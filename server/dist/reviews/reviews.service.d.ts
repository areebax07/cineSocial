import { PrismaService } from '../prisma/prisma.service.js';
import { TitlesService } from '../titles/titles.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { ListReviewsDto } from './dto/list-reviews.dto.js';
export declare class ReviewsService {
    private prisma;
    private titlesService;
    constructor(prisma: PrismaService, titlesService: TitlesService);
    private resolveTitleId;
    create(userId: string, dto: CreateReviewDto): Promise<{
        user: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
        title: {
            id: string;
            tmdbId: number;
            type: string;
            name: string;
            posterUrl: string | null;
        };
        comments: ({
            user: {
                id: string;
                displayName: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            body: string;
            createdAt: Date;
            userId: string;
            reviewId: string;
            parentCommentId: string | null;
        })[];
        _count: {
            likes: number;
            comments: number;
        };
    } & {
        id: string;
        rating: number;
        body: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        titleId: string;
    }>;
    findAll(dto: ListReviewsDto, viewerId: string): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            likedByMe: boolean;
            user: {
                id: string;
                displayName: string;
                avatarUrl: string | null;
            };
            title: {
                id: string;
                tmdbId: number;
                type: string;
                name: string;
                posterUrl: string | null;
            };
            comments: ({
                user: {
                    id: string;
                    displayName: string;
                    avatarUrl: string | null;
                };
            } & {
                id: string;
                body: string;
                createdAt: Date;
                userId: string;
                reviewId: string;
                parentCommentId: string | null;
            })[];
            _count: {
                likes: number;
                comments: number;
            };
            id: string;
            rating: number;
            body: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            titleId: string;
        }[];
    }>;
    findOne(id: string, viewerId: string): Promise<{
        likedByMe: boolean;
        user: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
        title: {
            id: string;
            tmdbId: number;
            type: string;
            name: string;
            posterUrl: string | null;
        };
        comments: ({
            user: {
                id: string;
                displayName: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            body: string;
            createdAt: Date;
            userId: string;
            reviewId: string;
            parentCommentId: string | null;
        })[];
        _count: {
            likes: number;
            comments: number;
        };
        id: string;
        rating: number;
        body: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        titleId: string;
    }>;
    update(userId: string, id: string, dto: UpdateReviewDto): Promise<{
        user: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
        title: {
            id: string;
            tmdbId: number;
            type: string;
            name: string;
            posterUrl: string | null;
        };
        comments: ({
            user: {
                id: string;
                displayName: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            body: string;
            createdAt: Date;
            userId: string;
            reviewId: string;
            parentCommentId: string | null;
        })[];
        _count: {
            likes: number;
            comments: number;
        };
    } & {
        id: string;
        rating: number;
        body: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        titleId: string;
    }>;
    remove(userId: string, id: string): Promise<{
        message: string;
    }>;
    toggleLike(userId: string, reviewId: string): Promise<{
        liked: boolean;
        likeCount: number;
    }>;
    addComment(userId: string, reviewId: string, rawBody: string): Promise<{
        user: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        body: string;
        createdAt: Date;
        userId: string;
        reviewId: string;
        parentCommentId: string | null;
    }>;
    removeComment(userId: string, reviewId: string, commentId: string): Promise<{
        message: string;
    }>;
}
