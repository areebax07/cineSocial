var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
const userSelect = { id: true, displayName: true, avatarUrl: true };
let CommentsService = class CommentsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        const review = await this.prisma.review.findUnique({
            where: { id: dto.reviewId },
            select: { id: true },
        });
        if (!review)
            throw new NotFoundException('Review not found');
        if (dto.parentCommentId) {
            const parent = await this.prisma.comment.findUnique({
                where: { id: dto.parentCommentId },
                select: { reviewId: true },
            });
            if (!parent)
                throw new NotFoundException('Parent comment not found');
            if (parent.reviewId !== dto.reviewId) {
                throw new BadRequestException('Parent comment belongs to a different review');
            }
        }
        return this.prisma.comment.create({
            data: {
                reviewId: dto.reviewId,
                userId,
                parentCommentId: dto.parentCommentId ?? null,
                body: dto.body,
            },
            include: { user: { select: userSelect } },
        });
    }
    async findAll(dto) {
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 10;
        const review = await this.prisma.review.findUnique({
            where: { id: dto.reviewId },
            select: { id: true },
        });
        if (!review)
            throw new NotFoundException('Review not found');
        const topWhere = { reviewId: dto.reviewId, parentCommentId: null };
        const [total, topLevel, replies] = await Promise.all([
            this.prisma.comment.count({ where: topWhere }),
            this.prisma.comment.findMany({
                where: topWhere,
                include: { user: { select: userSelect } },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.comment.findMany({
                where: { reviewId: dto.reviewId, parentCommentId: { not: null } },
                include: { user: { select: userSelect } },
                orderBy: { createdAt: 'asc' },
            }),
        ]);
        const nodes = new Map();
        for (const c of [...topLevel, ...replies]) {
            nodes.set(c.id, { ...c, replies: [] });
        }
        for (const r of replies) {
            nodes.get(r.parentCommentId)?.replies.push(nodes.get(r.id));
        }
        return {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            items: topLevel.map((c) => nodes.get(c.id)),
        };
    }
    async update(userId, id, dto) {
        await this.assertOwner(userId, id, 'edit');
        return this.prisma.comment.update({
            where: { id },
            data: { body: dto.body },
            include: { user: { select: userSelect } },
        });
    }
    async remove(userId, id) {
        await this.assertOwner(userId, id, 'delete');
        await this.prisma.comment.delete({ where: { id } });
        return { message: 'Comment deleted' };
    }
    async assertOwner(userId, id, action) {
        const comment = await this.prisma.comment.findUnique({
            where: { id },
            select: { userId: true },
        });
        if (!comment)
            throw new NotFoundException('Comment not found');
        if (comment.userId !== userId) {
            throw new ForbiddenException(`You can only ${action} your own comment`);
        }
    }
};
CommentsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], CommentsService);
export { CommentsService };
//# sourceMappingURL=comments.service.js.map