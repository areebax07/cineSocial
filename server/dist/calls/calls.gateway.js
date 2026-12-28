var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CallsGateway_1;
import { HttpException, Logger, ValidationPipe } from '@nestjs/common';
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer, } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CallsService } from './calls.service.js';
import { LivekitService } from './livekit.service.js';
import { StartCallDto } from './dto/start-call.dto.js';
import { CallIdDto } from './dto/call-id.dto.js';
import { MuteCallDto } from './dto/mute-call.dto.js';
const RING_TIMEOUT_MS = 30_000;
const callRoom = (callId) => `call:${callId}`;
const userRoom = (userId) => `user:${userId}`;
let CallsGateway = CallsGateway_1 = class CallsGateway {
    calls;
    livekit;
    server;
    logger = new Logger(CallsGateway_1.name);
    validator = new ValidationPipe({ whitelist: true, transform: true });
    timers = new Map();
    constructor(calls, livekit) {
        this.calls = calls;
        this.livekit = livekit;
    }
    async handle(client, fn) {
        try {
            const userId = client.data.userId;
            if (!userId) {
                return { ok: false, error: 'Not authenticated yet - wait for the "ready" event' };
            }
            return { ok: true, ...(await fn(userId)) };
        }
        catch (e) {
            return this.fail(e);
        }
    }
    parse(metatype, payload) {
        return this.validator.transform(payload, { type: 'body', metatype });
    }
    fail(e) {
        if (e instanceof HttpException) {
            const res = e.getResponse();
            const msg = typeof res === 'string' ? res : (res?.message ?? e.message);
            return { ok: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
        this.logger.error(e);
        return { ok: false, error: 'Internal server error' };
    }
    track(client, callId) {
        (client.data.callIds ??= new Set()).add(callId);
    }
    clearTimer(callId) {
        clearTimeout(this.timers.get(callId));
        this.timers.delete(callId);
    }
    endRoom(callId) {
        this.clearTimer(callId);
        const room = callRoom(callId);
        this.server.to(room).emit('call:ended', { callId });
        this.server.in(room).socketsLeave(room);
    }
    async leaveAndAnnounce(userId, callId) {
        const result = await this.calls.leaveCall(userId, callId);
        if (!result)
            return { ended: false };
        if (result.ended) {
            this.endRoom(callId);
        }
        else {
            this.server.to(callRoom(callId)).emit('call:participant-left', { callId, userId });
        }
        return result;
    }
    async onRingTimeout(callId) {
        this.timers.delete(callId);
        try {
            const missed = await this.calls.markMissedIfRinging(callId);
            if (!missed)
                return;
            for (const id of missed.userIds) {
                this.server
                    .to(userRoom(id))
                    .emit('call:missed', { callId, conversationId: missed.conversationId });
            }
            this.server.in(callRoom(callId)).socketsLeave(callRoom(callId));
        }
        catch (e) {
            this.logger.error(e);
        }
    }
    onStart(client, payload) {
        return this.handle(client, async (userId) => {
            const dto = await this.parse(StartCallDto, payload);
            const { call, calleeIds } = await this.calls.startCall(userId, dto);
            const livekit = await this.livekit.createToken(call.id, userId);
            await client.join(callRoom(call.id));
            this.track(client, call.id);
            for (const id of calleeIds) {
                this.server.to(userRoom(id)).emit('call:incoming', { call, from: userId });
            }
            this.timers.set(call.id, setTimeout(() => void this.onRingTimeout(call.id), RING_TIMEOUT_MS));
            return { call, livekit };
        });
    }
    onAccept(client, payload) {
        return this.handle(client, async (userId) => {
            const { callId } = await this.parse(CallIdDto, payload);
            const { call, peers } = await this.calls.acceptCall(userId, callId);
            const livekit = await this.livekit.createToken(callId, userId);
            this.clearTimer(callId);
            await client.join(callRoom(callId));
            this.track(client, callId);
            client.to(callRoom(callId)).emit('call:participant-joined', { callId, userId });
            return { call, peers, livekit };
        });
    }
    onDecline(client, payload) {
        return this.handle(client, async (userId) => {
            const { callId } = await this.parse(CallIdDto, payload);
            const { ended } = await this.calls.declineCall(userId, callId);
            if (ended) {
                this.endRoom(callId);
            }
            else {
                this.server.to(callRoom(callId)).emit('call:declined', { callId, userId });
            }
            return { ended };
        });
    }
    onEnd(client, payload) {
        return this.handle(client, async (userId) => {
            const { callId } = await this.parse(CallIdDto, payload);
            await client.leave(callRoom(callId));
            client.data.callIds?.delete(callId);
            const { ended } = await this.leaveAndAnnounce(userId, callId);
            return { ended };
        });
    }
    onMute(client, payload) {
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
    async handleDisconnect(client) {
        const userId = client.data.userId;
        const callIds = client.data.callIds;
        if (!userId || !callIds)
            return;
        for (const callId of callIds) {
            try {
                await this.leaveAndAnnounce(userId, callId);
            }
            catch (e) {
                this.logger.error(e);
            }
        }
    }
};
__decorate([
    WebSocketServer(),
    __metadata("design:type", Server)
], CallsGateway.prototype, "server", void 0);
__decorate([
    SubscribeMessage('call:start'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], CallsGateway.prototype, "onStart", null);
__decorate([
    SubscribeMessage('call:accept'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], CallsGateway.prototype, "onAccept", null);
__decorate([
    SubscribeMessage('call:decline'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], CallsGateway.prototype, "onDecline", null);
__decorate([
    SubscribeMessage('call:end'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], CallsGateway.prototype, "onEnd", null);
__decorate([
    SubscribeMessage('call:mute'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], CallsGateway.prototype, "onMute", null);
CallsGateway = CallsGateway_1 = __decorate([
    WebSocketGateway({ cors: { origin: true } }),
    __metadata("design:paramtypes", [CallsService,
        LivekitService])
], CallsGateway);
export { CallsGateway };
//# sourceMappingURL=calls.gateway.js.map