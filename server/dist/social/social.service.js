var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
const userSelect = { id: true, displayName: true, avatarUrl: true, bio: true };
const slimUser = { id: true, displayName: true, avatarUrl: true };
const slimTitle = {
    id: true,
    tmdbId: true,
    type: true,
    name: true,
    posterUrl: true,
    releaseYear: true,
};
let SocialService = class SocialService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async assertActiveUser(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: { id: true, status: true },
        });
        if (!user || user.status !== 'active') {
            throw new NotFoundException('User not found');
        }
    }
    async followedSet(viewerId, ids) {
        if (ids.length === 0)
            return new Set();
        const rows = await this.prisma.follow.findMany({
            where: { followerId: viewerId, followingId: { in: ids } },
            select: { followingId: true },
        });
        return new Set(rows.map((r) => r.followingId));
    }
    async follow(followerId, targetId) {
        if (followerId === targetId) {
            throw new BadRequestException('You cannot follow yourself');
        }
        await this.assertActiveUser(targetId);
        await this.prisma.follow.createMany({
            data: [{ followerId, followingId: targetId }],
            skipDuplicates: true,
        });
        const followerCount = await this.prisma.follow.count({
            where: { followingId: targetId },
        });
        return { following: true, followerCount };
    }
    async unfollow(followerId, targetId) {
        await this.prisma.follow.deleteMany({
            where: { followerId, followingId: targetId },
        });
        const followerCount = await this.prisma.follow.count({
            where: { followingId: targetId },
        });
        return { following: false, followerCount };
    }
    async getFollowers(userId, viewerId, dto) {
        await this.assertActiveUser(userId);
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 20;
        const where = { followingId: userId, follower: { status: 'active' } };
        const [total, rows] = await Promise.all([
            this.prisma.follow.count({ where }),
            this.prisma.follow.findMany({
                where,
                include: { follower: { select: userSelect } },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
        ]);
        const mine = await this.followedSet(viewerId, rows.map((r) => r.followerId));
        return {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            items: rows.map((r) => ({
                ...r.follower,
                followedAt: r.createdAt,
                isFollowedByMe: mine.has(r.followerId),
            })),
        };
    }
    async getFollowing(userId, viewerId, dto) {
        await this.assertActiveUser(userId);
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 20;
        const where = { followerId: userId, following: { status: 'active' } };
        const [total, rows] = await Promise.all([
            this.prisma.follow.count({ where }),
            this.prisma.follow.findMany({
                where,
                include: { following: { select: userSelect } },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
        ]);
        const mine = await this.followedSet(viewerId, rows.map((r) => r.followingId));
        return {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            items: rows.map((r) => ({
                ...r.following,
                followedAt: r.createdAt,
                isFollowedByMe: mine.has(r.followingId),
            })),
        };
    }
    async searchUsers(viewerId, dto) {
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 20;
        const where = {
            status: 'active',
            id: { not: viewerId },
            displayName: { contains: dto.q.trim(), mode: 'insensitive' },
        };
        const [total, users] = await Promise.all([
            this.prisma.user.count({ where }),
            this.prisma.user.findMany({
                where,
                select: { ...userSelect, favouriteGenres: true },
                orderBy: { displayName: 'asc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
        ]);
        const mine = await this.followedSet(viewerId, users.map((u) => u.id));
        return {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            items: users.map((u) => ({ ...u, isFollowing: mine.has(u.id) })),
        };
    }
    async getFeed(userId, dto) {
        const limit = dto.limit ?? 20;
        const before = dto.before ? new Date(dto.before) : undefined;
        const follows = await this.prisma.follow.findMany({
            where: {
                followerId: userId,
                following: { status: 'active', profileVisibility: { not: 'private' } },
            },
            select: { followingId: true },
        });
        const ids = follows.map((f) => f.followingId);
        if (ids.length === 0)
            return { items: [], nextCursor: null };
        const [reviews, entries] = await Promise.all([
            this.prisma.review.findMany({
                where: {
                    userId: { in: ids },
                    ...(before && { createdAt: { lt: before } }),
                },
                include: {
                    user: { select: slimUser },
                    title: { select: slimTitle },
                    _count: { select: { likes: true, comments: true } },
                },
                orderBy: { createdAt: 'desc' },
                take: limit,
            }),
            this.prisma.watchlistEntry.findMany({
                where: {
                    userId: { in: ids },
                    ...(before && { addedAt: { lt: before } }),
                },
                include: {
                    user: { select: slimUser },
                    title: { select: slimTitle },
                },
                orderBy: { addedAt: 'desc' },
                take: limit,
            }),
        ]);
        const merged = [
            ...reviews.map((r) => ({
                type: 'review',
                id: r.id,
                createdAt: r.createdAt,
                user: r.user,
                title: r.title,
                rating: r.rating,
                body: r.body,
                likeCount: r._count.likes,
                commentCount: r._count.comments,
            })),
            ...entries.map((w) => ({
                type: 'watchlist',
                id: w.id,
                createdAt: w.addedAt,
                user: w.user,
                title: w.title,
                status: w.status,
            })),
        ]
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .slice(0, limit);
        return {
            items: merged,
            nextCursor: merged.length === limit
                ? merged[merged.length - 1].createdAt.toISOString()
                : null,
        };
    }
    async suggestTitle(senderId, recipientId, titleId, note) {
        if (senderId === recipientId) {
            throw new BadRequestException('You cannot suggest a title to yourself');
        }
        await this.assertActiveUser(recipientId);
        const title = await this.prisma.title.findUnique({
            where: { id: titleId },
            select: { id: true, name: true },
        });
        if (!title)
            throw new NotFoundException('Title not found');
        let conversation = await this.prisma.conversation.findFirst({
            where: {
                type: 'direct',
                AND: [
                    { participants: { some: { userId: senderId } } },
                    { participants: { some: { userId: recipientId } } },
                ],
            },
            select: { id: true },
        });
        if (!conversation) {
            conversation = await this.prisma.conversation.create({
                data: {
                    type: 'direct',
                    participants: {
                        create: [{ userId: senderId }, { userId: recipientId }],
                    },
                },
                select: { id: true },
            });
        }
        const body = note?.trim() || `Recommended "${title.name}" for you to watch!`;
        return this.prisma.message.create({
            data: {
                conversationId: conversation.id,
                senderId,
                body,
                sharedTitleId: title.id,
            },
        });
    }
};
SocialService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], SocialService);
export { SocialService };
//# sourceMappingURL=social.service.js.map