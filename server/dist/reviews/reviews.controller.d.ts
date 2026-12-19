import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { ListReviewsDto } from './dto/list-reviews.dto.js';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    create(req: any, dto: CreateReviewDto): Promise<{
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
    findAll(dto: ListReviewsDto, req: any): Promise<{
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
    findOne(id: string, req: any): Promise<{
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
    update(req: any, id: string, dto: UpdateReviewDto): Promise<{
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
    removeComment(req: any, id: string, commentId: string): Promise<{
        message: string;
    }>;
}
