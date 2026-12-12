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
var ChatGateway_1;
import { HttpException, Logger, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer, } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service.js';
import { SendMessageDto } from './dto/send-message.dto.js';
const roomOf = (conversationId) => `conversation:${conversationId}`;
const userRoom = (userId) => `user:${userId}`;
let ChatGateway = ChatGateway_1 = class ChatGateway {
    jwtService;
    chatService;
    server;
    logger = new Logger(ChatGateway_1.name);
    validator = new ValidationPipe({ whitelist: true, transform: true });
    constructor(jwtService, chatService) {
        this.jwtService = jwtService;
        this.chatService = chatService;
    }
    async handleConnection(client) {
        try {
            const header = client.handshake.headers.authorization;
            const token = client.handshake.auth?.token ??
                (header?.startsWith('Bearer ') ? header.slice(7) : undefined);
            if (!token)
                throw new Error('Missing token');
            const payload = await this.jwtService.verifyAsync(token);
            const userId = await this.chatService.validateUser(payload.sub);
            if (!userId)
                throw new Error('Inactive or unknown user');
            client.data.userId = userId;
            await client.join(userRoom(userId));
            const conversationIds = await this.chatService.getConversationIds(userId);
            if (conversationIds.length > 0) {
                await client.join(conversationIds.map(roomOf));
            }
            client.emit('ready', { userId });
        }
        catch {
            client.emit('auth:error', { message: 'Unauthorized' });
            client.disconnect(true);
        }
    }
    async onSend(client, payload) {
        try {
            const userId = client.data.userId;
            if (!userId)
                return { ok: false, error: 'Not authenticated' };
            const dto = (await this.validator.transform(payload, {
                type: 'body',
                metatype: SendMessageDto,
            }));
            const message = await this.chatService.sendMessage(userId, dto);
            this.server.to(roomOf(dto.conversationId)).emit('message:new', message);
            return { ok: true, message };
        }
        catch (e) {
            return this.fail(e);
        }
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
    async notifyJoined(userIds, conversation) {
        for (const id of userIds) {
            this.server.in(userRoom(id)).socketsJoin(roomOf(conversation.id));
            this.server.to(userRoom(id)).emit('conversation:new', conversation);
        }
    }
    notifyLeft(userId, conversationId) {
        this.server.in(userRoom(userId)).socketsLeave(roomOf(conversationId));
        this.server
            .to(roomOf(conversationId))
            .emit('conversation:participant-left', { conversationId, userId });
    }
    emitToConversation(conversationId, event, payload) {
        this.server.to(roomOf(conversationId)).emit(event, payload);
    }
};
__decorate([
    WebSocketServer(),
    __metadata("design:type", Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    SubscribeMessage('message:send'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "onSend", null);
ChatGateway = ChatGateway_1 = __decorate([
    WebSocketGateway({ cors: { origin: true } }),
    __metadata("design:paramtypes", [JwtService,
        ChatService])
], ChatGateway);
export { ChatGateway };
//# sourceMappingURL=chat.gateway.js.map