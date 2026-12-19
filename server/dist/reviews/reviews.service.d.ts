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
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
        title: {
            type: string;
            id: string;
            name: string;
            tmdbId: number;
            posterUrl: string | null;
        };
        comments: ({
            user: {
                displayName: string;
                id: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            body: string;
            reviewId: string;
            parentCommentId: string | null;
        })[];
        _count: {
            comments: number;
            likes: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        titleId: string;
        rating: number;
        userId: string;
        body: string;
    }>;
    findAll(dto: ListReviewsDto, viewerId: string): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            likedByMe: boolean;
            user: {
                displayName: string;
                id: string;
                avatarUrl: string | null;
            };
            title: {
                type: string;
                id: string;
                name: string;
                tmdbId: number;
                posterUrl: string | null;
            };
            comments: ({
                user: {
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
            } & {
                id: string;
                createdAt: Date;
                userId: string;
                body: string;
                reviewId: string;
                parentCommentId: string | null;
            })[];
            _count: {
                comments: number;
                likes: number;
            };
            id: string;
            createdAt: Date;
            updatedAt: Date;
            titleId: string;
            rating: number;
            userId: string;
            body: string;
        }[];
    }>;
    findOne(id: string, viewerId: string): Promise<{
        likedByMe: boolean;
        user: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
        title: {
            type: string;
            id: string;
            name: string;
            tmdbId: number;
            posterUrl: string | null;
        };
        comments: ({
            user: {
                displayName: string;
                id: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            body: string;
            reviewId: string;
            parentCommentId: string | null;
        })[];
        _count: {
            comments: number;
            likes: number;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        titleId: string;
        rating: number;
        userId: string;
        body: string;
    }>;
    update(userId: string, id: string, dto: UpdateReviewDto): Promise<{
        user: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
        title: {
            type: string;
            id: string;
            name: string;
            tmdbId: number;
            posterUrl: string | null;
        };
        comments: ({
            user: {
                displayName: string;
                id: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            body: string;
            reviewId: string;
            parentCommentId: string | null;
        })[];
        _count: {
            comments: number;
            likes: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        titleId: string;
        rating: number;
        userId: string;
        body: string;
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
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        body: string;
        reviewId: string;
        parentCommentId: string | null;
    }>;
    removeComment(userId: string, reviewId: string, commentId: string): Promise<{
        message: string;
    }>;
}
