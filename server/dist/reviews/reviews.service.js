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
import { TitlesService } from '../titles/titles.service.js';
const reviewInclude = {
    user: { select: { id: true, displayName: true, avatarUrl: true } },
    title: {
        select: { id: true, tmdbId: true, type: true, name: true, posterUrl: true },
    },
    comments: {
        include: {
            user: { select: { id: true, displayName: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'asc' },
    },
    _count: { select: { likes: true, comments: true } },
};
let ReviewsService = class ReviewsService {
    prisma;
    titlesService;
    constructor(prisma, titlesService) {
        this.prisma = prisma;
        this.titlesService = titlesService;
    }
    async resolveTitleId(dto) {
        if (dto.titleId) {
            const title = await this.prisma.title.findUnique({
                where: { id: dto.titleId },
                select: { id: true },
            });
            if (!title)
                throw new NotFoundException('Title not found');
            return title.id;
        }
        if (!dto.tmdbId || !dto.type) {
            throw new BadRequestException('Provide either titleId OR both tmdbId and type ("movie" | "tv")');
        }
        const existing = await this.prisma.title.findUnique({
            where: { tmdbId: dto.tmdbId },
            select: { id: true },
        });
        if (existing)
            return existing.id;
        const cached = await this.titlesService.getTitleDetailsAndCache(dto.type, dto.tmdbId);
        return cached.id;
    }
    async create(userId, dto) {
        const titleId = await this.resolveTitleId(dto);
        const existing = await this.prisma.review.findUnique({
            where: { userId_titleId: { userId, titleId } },
            select: { id: true },
        });
        if (existing) {
            throw new ConflictException('You have already reviewed this title. Update your existing review instead.');
        }
        return this.prisma.review.create({
            data: { userId, titleId, rating: dto.rating, body: dto.body },
            include: reviewInclude,
        });
    }
    async findAll(dto, viewerId) {
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 10;
        const where = {
            ...(dto.titleId ? { titleId: dto.titleId } : {}),
            ...(dto.userId ? { userId: dto.userId } : {}),
        };
        const [total, items] = await Promise.all([
            this.prisma.review.count({ where }),
            this.prisma.review.findMany({
                where,
                include: {
                    ...reviewInclude,
                    likes: { where: { userId: viewerId }, select: { userId: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
        ]);
        return {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            items: items.map(({ likes, ...review }) => ({
                ...review,
                likedByMe: likes.length > 0,
            })),
        };
    }
    async findOne(id, viewerId) {
        const review = await this.prisma.review.findUnique({
            where: { id },
            include: {
                ...reviewInclude,
                likes: { where: { userId: viewerId }, select: { userId: true } },
            },
        });
        if (!review)
            throw new NotFoundException('Review not found');
        const { likes, ...rest } = review;
        return { ...rest, likedByMe: likes.length > 0 };
    }
    async update(userId, id, dto) {
        const review = await this.prisma.review.findUnique({ where: { id } });
        if (!review)
            throw new NotFoundException('Review not found');
        if (review.userId !== userId) {
            throw new ForbiddenException('You can only edit your own review');
        }
        return this.prisma.review.update({
            where: { id },
            data: {
                ...(dto.rating !== undefined && { rating: dto.rating }),
                ...(dto.body !== undefined && { body: dto.body }),
            },
            include: reviewInclude,
        });
    }
    async remove(userId, id) {
        const review = await this.prisma.review.findUnique({ where: { id } });
        if (!review)
            throw new NotFoundException('Review not found');
        if (review.userId !== userId) {
            throw new ForbiddenException('You can only delete your own review');
        }
        await this.prisma.review.delete({ where: { id } });
        return { message: 'Review deleted' };
    }
    async toggleLike(userId, reviewId) {
        const review = await this.prisma.review.findUnique({
            where: { id: reviewId },
            select: { id: true },
        });
        if (!review)
            throw new NotFoundException('Review not found');
        const liked = await this.prisma.$transaction(async (tx) => {
            const { count } = await tx.reviewLike.deleteMany({
                where: { userId, reviewId },
            });
            if (count > 0)
                return false;
            await tx.reviewLike.create({ data: { userId, reviewId } });
            return true;
        });
        const likeCount = await this.prisma.reviewLike.count({ where: { reviewId } });
        return { liked, likeCount };
    }
    async addComment(userId, reviewId, rawBody) {
        const body = rawBody.trim();
        if (!body) {
            throw new BadRequestException('Comment body cannot be empty');
        }
        const review = await this.prisma.review.findUnique({
            where: { id: reviewId },
            select: { id: true },
        });
        if (!review)
            throw new NotFoundException('Review not found');
        return this.prisma.comment.create({
            data: { userId, reviewId, body },
            include: {
                user: { select: { id: true, displayName: true, avatarUrl: true } },
            },
        });
    }
    async removeComment(userId, reviewId, commentId) {
        const comment = await this.prisma.comment.findUnique({
            where: { id: commentId },
        });
        if (!comment || comment.reviewId !== reviewId) {
            throw new NotFoundException('Comment not found');
        }
        if (comment.userId !== userId) {
            throw new ForbiddenException('You can only delete your own comment');
        }
        await this.prisma.comment.delete({ where: { id: commentId } });
        return { message: 'Comment deleted' };
    }
};
ReviewsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        TitlesService])
], ReviewsService);
export { ReviewsService };
//# sourceMappingURL=reviews.service.js.map