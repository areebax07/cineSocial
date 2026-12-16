import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { ListReviewsDto } from './dto/list-reviews.dto.js';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    create(req: any, dto: CreateReviewDto): Promise<{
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
    findAll(dto: ListReviewsDto, req: any): Promise<{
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
    findOne(id: string, req: any): Promise<{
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
    update(req: any, id: string, dto: UpdateReviewDto): Promise<{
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
    remove(req: any, id: string): Promise<{
        message: string;
    }>;
    toggleLike(req: any, id: string): Promise<{
        liked: boolean;
        likeCount: number;
    }>;
    addComment(req: any, id: string, payload: {
        body?: string;
        content?: string;
    }): Promise<{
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
    removeComment(req: any, id: string, commentId: string): Promise<{
        message: string;
    }>;
}
