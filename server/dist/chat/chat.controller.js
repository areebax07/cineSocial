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
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ChatService } from './chat.service.js';
import { ChatGateway } from './chat.gateway.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { AddParticipantsDto } from './dto/add-participants.dto.js';
import { UpdateMessageDto } from './dto/update-message.dto.js';
import { ListMessagesDto } from './dto/list-messages.dto.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
let ChatController = class ChatController {
    chatService;
    chatGateway;
    constructor(chatService, chatGateway) {
        this.chatService = chatService;
        this.chatGateway = chatGateway;
    }
    async createConversation(req, dto) {
        const { conversation, created } = await this.chatService.createConversation(req.user.id, dto);
        if (created) {
            await this.chatGateway.notifyJoined(conversation.participants.map((p) => p.userId), conversation);
        }
        return { ...conversation, created };
    }
    listConversations(req, dto) {
        return this.chatService.listConversations(req.user.id, dto);
    }
    async addParticipants(req, id, dto) {
        const { conversation, addedUserIds } = await this.chatService.addParticipants(req.user.id, id, dto.userIds);
        await this.chatGateway.notifyJoined(addedUserIds, conversation);
        return conversation;
    }
    async leave(req, id) {
        const result = await this.chatService.leaveConversation(req.user.id, id);
        this.chatGateway.notifyLeft(req.user.id, id);
        return result;
    }
    messages(req, id, dto) {
        return this.chatService.getMessages(req.user.id, id, dto);
    }
    async editMessage(req, id, dto) {
        const message = await this.chatService.editMessage(req.user.id, id, dto);
        this.chatGateway.emitToConversation(message.conversationId, 'message:updated', message);
        return message;
    }
    async deleteMessage(req, id) {
        const { conversationId } = await this.chatService.deleteMessage(req.user.id, id);
        this.chatGateway.emitToConversation(conversationId, 'message:deleted', {
            id,
            conversationId,
        });
        return { message: 'Message deleted' };
    }
};
__decorate([
    Post('conversations'),
    ApiOperation({
        summary: 'Create a direct or group conversation (an existing 1-on-1 is reused)',
    }),
    __param(0, Req()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateConversationDto]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "createConversation", null);
__decorate([
    Get('conversations'),
    ApiOperation({ summary: 'List my conversations with last message, newest activity first' }),
    __param(0, Req()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "listConversations", null);
__decorate([
    Post('conversations/:id/participants'),
    ApiOperation({ summary: 'Add people to a group conversation' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, AddParticipantsDto]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "addParticipants", null);
__decorate([
    Delete('conversations/:id/leave'),
    ApiOperation({ summary: 'Leave a group conversation' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "leave", null);
__decorate([
    Get('conversations/:id/messages'),
    ApiOperation({ summary: 'Message history, newest first (cursor pagination via before)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, ListMessagesDto]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "messages", null);
__decorate([
    Patch('messages/:id'),
    ApiOperation({ summary: 'Edit your own message (broadcasts message:updated)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, UpdateMessageDto]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "editMessage", null);
__decorate([
    Delete('messages/:id'),
    ApiOperation({ summary: 'Delete your own message (broadcasts message:deleted)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "deleteMessage", null);
ChatController = __decorate([
    ApiTags('Chat'),
    ApiBearerAuth(),
    UseGuards(JwtAuthGuard),
    Controller('chat'),
    __metadata("design:paramtypes", [ChatService,
        ChatGateway])
], ChatController);
export { ChatController };
//# sourceMappingURL=chat.controller.js.map