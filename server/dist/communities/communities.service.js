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
const isDuplicate = (e) => e?.code === 'P2002';
let CommunitiesService = class CommunitiesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getCommunity(id) {
        const community = await this.prisma.community.findUnique({ where: { id } });
        if (!community)
            throw new NotFoundException('Community not found');
        return community;
    }
    getMembership(communityId, userId) {
        return this.prisma.communityMember.findUnique({
            where: { communityId_userId: { communityId, userId } },
        });
    }
    async assertOwner(communityId, userId) {
        const community = await this.getCommunity(communityId);
        if (community.ownerId !== userId) {
            throw new ForbiddenException('Only the community owner can do this');
        }
        return community;
    }
    page(dto) {
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 20;
        return { page, limit, skip: (page - 1) * limit };
    }
    async create(userId, dto) {
        try {
            return await this.prisma.community.create({
                data: {
                    ownerId: userId,
                    name: dto.name.trim(),
                    description: dto.description,
                    members: { create: { userId, role: 'owner' } },
                },
                include: { _count: { select: { members: true, posts: true } } },
            });
        }
        catch (e) {
            if (isDuplicate(e)) {
                throw new ConflictException('A community with this name already exists');
            }
            throw e;
        }
    }
    async findAll(userId, dto) {
        const { page, limit, skip } = this.page(dto);
        const where = dto.q?.trim()
            ? { name: { contains: dto.q.trim(), mode: 'insensitive' } }
            : {};
        const [total, rows] = await Promise.all([
            this.prisma.community.count({ where }),
            this.prisma.community.findMany({
                where,
                include: {
                    _count: { select: { members: true, posts: true } },
                    members: { where: { userId }, select: { role: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
        ]);
        return {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            items: rows.map(({ members, ...c }) => ({
                ...c,
                isMember: members.length > 0,
                myRole: members[0]?.role ?? null,
            })),
        };
    }
    async findOne(userId, id) {
        const community = await this.prisma.community.findUnique({
            where: { id },
            include: {
                owner: { select: slimUser },
                _count: { select: { members: true, posts: true } },
                members: { where: { userId }, select: { role: true } },
            },
        });
        if (!community)
            throw new NotFoundException('Community not found');
        const { members, ...rest } = community;
        return { ...rest, isMember: members.length > 0, myRole: members[0]?.role ?? null };
    }
    async update(userId, id, dto) {
        await this.assertOwner(id, userId);
        try {
            return await this.prisma.community.update({
                where: { id },
                data: {
                    ...(dto.name !== undefined && { name: dto.name.trim() }),
                    ...(dto.description !== undefined && { description: dto.description }),
                },
            });
        }
        catch (e) {
            if (isDuplicate(e)) {
                throw new ConflictException('A community with this name already exists');
            }
            throw e;
        }
    }
    async remove(userId, id) {
        await this.assertOwner(id, userId);
        await this.prisma.community.delete({ where: { id } });
        return { message: 'Community deleted' };
    }
    async join(userId, id) {
        await this.getCommunity(id);
        await this.prisma.communityMember.createMany({
            data: [{ communityId: id, userId, role: 'member' }],
            skipDuplicates: true,
        });
        const membership = await this.getMembership(id, userId);
        return { joined: true, role: membership.role };
    }
    async leave(userId, id) {
        await this.getCommunity(id);
        const membership = await this.getMembership(id, userId);
        if (!membership)
            return { left: true };
        if (membership.role === 'owner') {
            throw new BadRequestException('The owner cannot leave. Transfer ownership to another member or delete the community.');
        }
        await this.prisma.communityMember.delete({
            where: { communityId_userId: { communityId: id, userId } },
        });
        return { left: true };
    }
    async getMembers(id, dto) {
        await this.getCommunity(id);
        const { page, limit, skip } = this.page(dto);
        const where = { communityId: id };
        const [total, rows] = await Promise.all([
            this.prisma.communityMember.count({ where }),
            this.prisma.communityMember.findMany({
                where,
                include: { user: { select: slimUser } },
                orderBy: { joinedAt: 'asc' },
                skip,
                take: limit,
            }),
        ]);
        return {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            items: rows.map((m) => ({ ...m.user, role: m.role, joinedAt: m.joinedAt })),
        };
    }
    async updateMemberRole(actorId, id, targetId, dto) {
        await this.assertOwner(id, actorId);
        if (targetId === actorId) {
            throw new BadRequestException('You cannot change your own role');
        }
        const target = await this.getMembership(id, targetId);
        if (!target)
            throw new NotFoundException('That user is not a member of this community');
        const key = (userId) => ({ communityId_userId: { communityId: id, userId } });
        if (dto.role === 'owner') {
            await this.prisma.$transaction([
                this.prisma.communityMember.update({ where: key(targetId), data: { role: 'owner' } }),
                this.prisma.communityMember.update({ where: key(actorId), data: { role: 'moderator' } }),
                this.prisma.community.update({ where: { id }, data: { ownerId: targetId } }),
            ]);
            return { userId: targetId, role: 'owner' };
        }
        await this.prisma.communityMember.update({
            where: key(targetId),
            data: { role: dto.role },
        });
        return { userId: targetId, role: dto.role };
    }
    async createPost(userId, id, dto) {
        await this.getCommunity(id);
        const membership = await this.getMembership(id, userId);
        if (!membership) {
            throw new ForbiddenException('Join this community to post');
        }
        return this.prisma.discussionPost.create({
            data: { communityId: id, authorId: userId, title: dto.title, body: dto.body },
            include: { author: { select: slimUser } },
        });
    }
    async listPosts(id, dto) {
        await this.getCommunity(id);
        const { page, limit, skip } = this.page(dto);
        const where = { communityId: id };
        const [total, items] = await Promise.all([
            this.prisma.discussionPost.count({ where }),
            this.prisma.discussionPost.findMany({
                where,
                include: { author: { select: slimUser } },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
        ]);
        return { page, limit, total, totalPages: Math.ceil(total / limit), items };
    }
    async getPost(communityId, postId) {
        const post = await this.prisma.discussionPost.findFirst({
            where: { id: postId, communityId },
        });
        if (!post)
            throw new NotFoundException('Post not found');
        return post;
    }
    async getOnePost(id, postId) {
        const post = await this.prisma.discussionPost.findFirst({
            where: { id: postId, communityId: id },
            include: { author: { select: slimUser } },
        });
        if (!post)
            throw new NotFoundException('Post not found');
        return post;
    }
    async updatePost(userId, id, postId, dto) {
        const post = await this.getPost(id, postId);
        if (post.authorId !== userId) {
            throw new ForbiddenException('You can only edit your own post');
        }
        return this.prisma.discussionPost.update({
            where: { id: postId },
            data: {
                ...(dto.title !== undefined && { title: dto.title }),
                ...(dto.body !== undefined && { body: dto.body }),
            },
            include: { author: { select: slimUser } },
        });
    }
    async removePost(userId, id, postId) {
        const post = await this.getPost(id, postId);
        if (post.authorId !== userId) {
            const membership = await this.getMembership(id, userId);
            if (!membership || membership.role === 'member') {
                throw new ForbiddenException('Only the author, a moderator or the owner can delete this post');
            }
        }
        await this.prisma.discussionPost.delete({ where: { id: postId } });
        return { message: 'Post deleted' };
    }
};
CommunitiesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], CommunitiesService);
export { CommunitiesService };
//# sourceMappingURL=communities.service.js.map