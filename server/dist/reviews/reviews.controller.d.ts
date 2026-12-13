import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { ListReviewsDto } from './dto/list-reviews.dto.js';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    create(req: any, dto: CreateReviewDto): Promise<{
        _count: {
            comments: number;
            likes: number;
        };
        title: {
            id: string;
            name: string;
            tmdbId: number;
            type: string;
            posterUrl: string | null;
        };
        user: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        updatedAt: Date;
        titleId: string;
        rating: number;
        userId: string;
        body: string;
        createdAt: Date;
    }>;
    findAll(dto: ListReviewsDto, req: any): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            likedByMe: boolean;
            _count: {
                comments: number;
                likes: number;
            };
            title: {
                id: string;
                name: string;
                tmdbId: number;
                type: string;
                posterUrl: string | null;
            };
            user: {
                id: string;
                displayName: string;
                avatarUrl: string | null;
            };
            id: string;
            updatedAt: Date;
            titleId: string;
            rating: number;
            userId: string;
            body: string;
            createdAt: Date;
        }[];
    }>;
    findOne(id: string, req: any): Promise<{
        likedByMe: boolean;
        _count: {
            comments: number;
            likes: number;
        };
        title: {
            id: string;
            name: string;
            tmdbId: number;
            type: string;
            posterUrl: string | null;
        };
        user: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
        id: string;
        updatedAt: Date;
        titleId: string;
        rating: number;
        userId: string;
        body: string;
        createdAt: Date;
    }>;
    update(req: any, id: string, dto: UpdateReviewDto): Promise<{
        _count: {
            comments: number;
            likes: number;
        };
        title: {
            id: string;
            name: string;
            tmdbId: number;
            type: string;
            posterUrl: string | null;
        };
        user: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        updatedAt: Date;
        titleId: string;
        rating: number;
        userId: string;
        body: string;
        createdAt: Date;
    }>;
    remove(req: any, id: string): Promise<{
        message: string;
    }>;
    toggleLike(req: any, id: string): Promise<{
        liked: boolean;
        likeCount: number;
    }>;
}
