var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
const slimUser = { id: true, displayName: true, avatarUrl: true };
const callInclude = {
    participants: { include: { user: { select: slimUser } } },
};
let CallsService = class CallsService {
    prisma;
    active = new Map();
    constructor(prisma) {
        this.prisma = prisma;
    }
    async onModuleInit() {
        const now = new Date();
        await this.prisma.callParticipant.updateMany({
            where: { leftAt: null, call: { status: { in: ['ringing', 'connected'] } } },
            data: { leftAt: now },
        });
        await this.prisma.callSession.updateMany({
            where: { status: 'ringing' },
            data: { status: 'missed', endedAt: now },
        });
        await this.prisma.callSession.updateMany({
            where: { status: 'connected' },
            data: { status: 'ended', endedAt: now },
        });
    }
    isInCall(callId, userId) {
        return this.active.get(callId)?.has(userId) ?? false;
    }
    async assertMember(conversationId, userId) {
        const participant = await this.prisma.conversationParticipant.findUnique({
            where: { conversationId_userId: { conversationId, userId } },
        });
        if (participant)
            return;
        const exists = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            select: { id: true },
        });
        if (!exists)
            throw new NotFoundException('Conversation not found');
        throw new ForbiddenException('You are not a participant in this conversation');
    }
    async getLiveCall(callId) {
        const call = await this.prisma.callSession.findUnique({
            where: { id: callId },
            include: { conversation: { select: { type: true } } },
        });
        if (!call)
            throw new NotFoundException('Call not found');
        if (call.status === 'ended' || call.status === 'missed') {
            throw new BadRequestException('This call has already ended');
        }
        return call;
    }
    async filterCallable(callerId, calleeIds) {
        const [callees, follows] = await Promise.all([
            this.prisma.user.findMany({
                where: { id: { in: calleeIds }, status: 'active' },
                select: { id: true, whoCanCall: true },
            }),
            this.prisma.follow.findMany({
                where: { followingId: callerId, followerId: { in: calleeIds } },
                select: { followerId: true },
            }),
        ]);
        const followedByCallee = new Set(follows.map((f) => f.followerId));
        return callees
            .filter((u) => u.whoCanCall === 'everyone' ||
            (u.whoCanCall === 'following' && followedByCallee.has(u.id)))
            .map((u) => u.id);
    }
    async finish(callId) {
        const now = new Date();
        await this.prisma.callParticipant.updateMany({
            where: { callId, leftAt: null },
            data: { leftAt: now },
        });
        await this.prisma.callSession.update({
            where: { id: callId },
            data: { status: 'ended', endedAt: now },
        });
        this.active.delete(callId);
    }
    async startCall(userId, dto) {
        await this.assertMember(dto.conversationId, userId);
        const busy = await this.prisma.callSession.findFirst({
            where: {
                conversationId: dto.conversationId,
                status: { in: ['ringing', 'connected'] },
            },
            select: { id: true },
        });
        if (busy) {
            throw new ConflictException('A call is already in progress in this conversation');
        }
        const others = await this.prisma.conversationParticipant.findMany({
            where: { conversationId: dto.conversationId, userId: { not: userId } },
            select: { userId: true },
        });
        const calleeIds = await this.filterCallable(userId, others.map((o) => o.userId));
        if (calleeIds.length === 0) {
            throw new ForbiddenException('No one in this conversation is accepting calls from you');
        }
        const call = await this.prisma.callSession.create({
            data: {
                conversationId: dto.conversationId,
                startedBy: userId,
                type: dto.type,
                participants: { create: { userId } },
            },
            include: callInclude,
        });
        this.active.set(call.id, new Set([userId]));
        return { call, calleeIds };
    }
    async acceptCall(userId, callId) {
        const call = await this.getLiveCall(callId);
        await this.assertMember(call.conversationId, userId);
        await this.prisma.callParticipant.upsert({
            where: { callId_userId: { callId, userId } },
            create: { callId, userId },
            update: { leftAt: null, joinedAt: new Date(), isMuted: false },
        });
        if (call.status === 'ringing') {
            await this.prisma.callSession.update({
                where: { id: callId },
                data: { status: 'connected' },
            });
        }
        const set = this.active.get(callId) ?? new Set();
        set.add(userId);
        this.active.set(callId, set);
        const updated = await this.prisma.callSession.findUnique({
            where: { id: callId },
            include: callInclude,
        });
        return { call: updated, peers: [...set].filter((id) => id !== userId) };
    }
    async declineCall(userId, callId) {
        const call = await this.getLiveCall(callId);
        await this.assertMember(call.conversationId, userId);
        if (call.conversation.type === 'direct' && call.status === 'ringing') {
            await this.finish(callId);
            return { ended: true };
        }
        return { ended: false };
    }
    async leaveCall(userId, callId) {
        const call = await this.prisma.callSession.findUnique({
            where: { id: callId },
            include: { conversation: { select: { type: true } } },
        });
        if (!call || call.status === 'ended' || call.status === 'missed')
            return null;
        await this.prisma.callParticipant.updateMany({
            where: { callId, userId, leftAt: null },
            data: { leftAt: new Date() },
        });
        const set = this.active.get(callId);
        set?.delete(userId);
        if (call.conversation.type === 'direct' || (set?.size ?? 0) === 0) {
            await this.finish(callId);
            return { ended: true };
        }
        return { ended: false };
    }
    async setMuted(userId, callId, muted) {
        if (!this.isInCall(callId, userId)) {
            throw new ForbiddenException('You are not in this call');
        }
        await this.prisma.callParticipant.update({
            where: { callId_userId: { callId, userId } },
            data: { isMuted: muted },
        });
        return { muted };
    }
    async markMissedIfRinging(callId) {
        const { count } = await this.prisma.callSession.updateMany({
            where: { id: callId, status: 'ringing' },
            data: { status: 'missed', endedAt: new Date() },
        });
        if (count === 0)
            return null;
        await this.prisma.callParticipant.updateMany({
            where: { callId, leftAt: null },
            data: { leftAt: new Date() },
        });
        this.active.delete(callId);
        const call = await this.prisma.callSession.findUnique({
            where: { id: callId },
            select: { conversationId: true },
        });
        const members = await this.prisma.conversationParticipant.findMany({
            where: { conversationId: call.conversationId },
            select: { userId: true },
        });
        return {
            conversationId: call.conversationId,
            userIds: members.map((m) => m.userId),
        };
    }
    async history(userId, dto) {
        await this.assertMember(dto.conversationId, userId);
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 20;
        const where = { conversationId: dto.conversationId };
        const [total, items] = await Promise.all([
            this.prisma.callSession.count({ where }),
            this.prisma.callSession.findMany({
                where,
                include: { starter: { select: slimUser }, ...callInclude },
                orderBy: { startedAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
        ]);
        return { page, limit, total, totalPages: Math.ceil(total / limit), items };
    }
};
CallsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], CallsService);
export { CallsService };
//# sourceMappingURL=calls.service.js.map