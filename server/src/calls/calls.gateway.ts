import {
  ForbiddenException,
  HttpException,
  Logger,
  ValidationPipe,
} from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CallsService } from './calls.service.js';
import { StartCallDto } from './dto/start-call.dto.js';
import { CallIdDto } from './dto/call-id.dto.js';
import { MuteCallDto } from './dto/mute-call.dto.js';
import { SignalDto } from './dto/signal.dto.js';
import { IceCandidateDto } from './dto/ice-candidate.dto.js';

const RING_TIMEOUT_MS = 30_000;
const callRoom = (callId: string) => `call:${callId}`;
const userRoom = (userId: string) => `user:${userId}`;

// Same default namespace as ChatGateway: the socket is authenticated there
// (client.data.userId, `user:<id>` room), so clients wait for the `ready` event.
@WebSocketGateway({ cors: { origin: true } })
export class CallsGateway implements OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  private readonly logger = new Logger(CallsGateway.name);
  private readonly validator = new ValidationPipe({ whitelist: true, transform: true });
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(private calls: CallsService) {}

  // ---------- helpers ----------

  private async handle(
    client: Socket,
    fn: (userId: string) => Promise<Record<string, unknown>> | Record<string, unknown>,
  ) {
    try {
      const userId = client.data.userId as string | undefined;
      if (!userId) {
        return { ok: false, error: 'Not authenticated yet - wait for the "ready" event' };
      }
      return { ok: true, ...(await fn(userId)) };
    } catch (e) {
      return this.fail(e);
    }
  }

  private parse<T extends object>(metatype: new () => T, payload: unknown): Promise<T> {
    return this.validator.transform(payload, { type: 'body', metatype }) as Promise<T>;
  }

  private fail(e: unknown) {
    if (e instanceof HttpException) {
      const res = e.getResponse() as any;
      const msg = typeof res === 'string' ? res : (res?.message ?? e.message);
      return { ok: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
    }
    this.logger.error(e);
    return { ok: false, error: 'Internal server error' };
  }

  private track(client: Socket, callId: string) {
    (client.data.callIds ??= new Set<string>()).add(callId);
  }

  private clearTimer(callId: string) {
    clearTimeout(this.timers.get(callId));
    this.timers.delete(callId);
  }

  private endRoom(callId: string) {
    this.clearTimer(callId);
    const room = callRoom(callId);
    this.server.to(room).emit('call:ended', { callId });
    this.server.in(room).socketsLeave(room);
  }

  private async leaveAndAnnounce(userId: string, callId: string) {
    const result = await this.calls.leaveCall(userId, callId);
    if (!result) return { ended: false };

    if (result.ended) {
      this.endRoom(callId);
    } else {
      this.server.to(callRoom(callId)).emit('call:participant-left', { callId, userId });
    }
    return result;
  }

  private relay(
    userId: string,
    callId: string,
    to: string,
    event: string,
    data: Record<string, unknown>,
  ) {
    if (!this.calls.isInCall(callId, userId) || !this.calls.isInCall(callId, to)) {
      throw new ForbiddenException('You and the recipient must both be in the call');
    }
    this.server.to(userRoom(to)).emit(event, { callId, from: userId, ...data });
    return {};
  }

  private async onRingTimeout(callId: string) {
    this.timers.delete(callId);
    try {
      const missed = await this.calls.markMissedIfRinging(callId);
      if (!missed) return;

      for (const id of missed.userIds) {
        this.server
          .to(userRoom(id))
          .emit('call:missed', { callId, conversationId: missed.conversationId });
      }
      this.server.in(callRoom(callId)).socketsLeave(callRoom(callId));
    } catch (e) {
      this.logger.error(e);
    }
  }

  // ---------- call lifecycle ----------

  @SubscribeMessage('call:start')
  onStart(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const dto = await this.parse(StartCallDto, payload);
      const { call, calleeIds } = await this.calls.startCall(userId, dto);

      await client.join(callRoom(call.id));
      this.track(client, call.id);

      for (const id of calleeIds) {
        this.server.to(userRoom(id)).emit('call:incoming', { call, from: userId });
      }
      this.timers.set(
        call.id,
        setTimeout(() => void this.onRingTimeout(call.id), RING_TIMEOUT_MS),
      );
      return { call };
    });
  }

  // Callee picks up. The ack lists `peers` so the joiner knows whom to send offers to.
  @SubscribeMessage('call:accept')
  onAccept(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const { callId } = await this.parse(CallIdDto, payload);
      const { call, peers } = await this.calls.acceptCall(userId, callId);

      this.clearTimer(callId);
      await client.join(callRoom(callId));
      this.track(client, callId);
      client.to(callRoom(callId)).emit('call:participant-joined', { callId, userId });
      return { call, peers };
    });
  }

  @SubscribeMessage('call:decline')
  onDecline(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const { callId } = await this.parse(CallIdDto, payload);
      const { ended } = await this.calls.declineCall(userId, callId);

      if (ended) {
        this.endRoom(callId);
      } else {
        this.server.to(callRoom(callId)).emit('call:declined', { callId, userId });
      }
      return { ended };
    });
  }

  // Hang up / leave. Ends the whole call for 1-on-1 or when the last person leaves.
  @SubscribeMessage('call:end')
  onEnd(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const { callId } = await this.parse(CallIdDto, payload);
      await client.leave(callRoom(callId));
      client.data.callIds?.delete(callId);
      const { ended } = await this.leaveAndAnnounce(userId, callId);
      return { ended };
    });
  }

  @SubscribeMessage('call:mute')
  onMute(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const dto = await this.parse(MuteCallDto, payload);
      const result = await this.calls.setMuted(userId, dto.callId, dto.muted);
      client.to(callRoom(dto.callId)).emit('call:muted', {
        callId: dto.callId,
        userId,
        muted: dto.muted,
      });
      return result;
    });
  }

  // ---------- WebRTC signaling relay (SDP + ICE) ----------

  @SubscribeMessage('call:offer')
  onOffer(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const dto = await this.parse(SignalDto, payload);
      return this.relay(userId, dto.callId, dto.to, 'call:offer', { sdp: dto.sdp });
    });
  }

  @SubscribeMessage('call:answer')
  onAnswer(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const dto = await this.parse(SignalDto, payload);
      return this.relay(userId, dto.callId, dto.to, 'call:answer', { sdp: dto.sdp });
    });
  }

  @SubscribeMessage('call:ice-candidate')
  onIce(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    return this.handle(client, async (userId) => {
      const dto = await this.parse(IceCandidateDto, payload);
      return this.relay(userId, dto.callId, dto.to, 'call:ice-candidate', {
        candidate: dto.candidate,
      });
    });
  }

  // A dropped connection counts as hanging up.
  async handleDisconnect(client: Socket) {
    const userId = client.data.userId as string | undefined;
    const callIds = client.data.callIds as Set<string> | undefined;
    if (!userId || !callIds) return;

    for (const callId of callIds) {
      try {
        await this.leaveAndAnnounce(userId, callId);
      } catch (e) {
        this.logger.error(e);
      }
    }
  }
}