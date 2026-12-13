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
    findAll(dto: ListReviewsDto, viewerId: string): Promise<{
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
    findOne(id: string, viewerId: string): Promise<{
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
    update(userId: string, id: string, dto: UpdateReviewDto): Promise<{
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
    remove(userId: string, id: string): Promise<{
        message: string;
    }>;
    toggleLike(userId: string, reviewId: string): Promise<{
        liked: boolean;
        likeCount: number;
    }>;
}
