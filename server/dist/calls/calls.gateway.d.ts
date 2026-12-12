import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CallsService } from './calls.service.js';
export declare class CallsGateway implements OnGatewayDisconnect {
    private calls;
    server: Server;
    private readonly logger;
    private readonly validator;
    private readonly timers;
    constructor(calls: CallsService);
    private handle;
    private parse;
    private fail;
    private track;
    private clearTimer;
    private endRoom;
    private leaveAndAnnounce;
    private relay;
    private onRingTimeout;
    onStart(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    onAccept(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    onDecline(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    onEnd(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    onMute(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    onOffer(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    onAnswer(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    onIce(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
    }>;
    handleDisconnect(client: Socket): Promise<void>;
}
