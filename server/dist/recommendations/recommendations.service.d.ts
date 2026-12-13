import { PrismaService } from '../prisma/prisma.service.js';
import { TitlesService } from '../titles/titles.service.js';
import { RecommendationFeedbackDto } from './dto/recommendation-feedback.dto.js';
export declare class RecommendationsService {
    private prisma;
    private titlesService;
    constructor(prisma: PrismaService, titlesService: TitlesService);
    getPersonalizedRails(userId: string): Promise<{
        matchedGenres: string[];
        moodTags: string[];
        rails: {
            forYou: any;
            fromFriends: {
                recommendedBy: {
                    id: string;
                    displayName: string;
                    avatarUrl: string | null;
                };
                friendRating: number;
                id: string;
                name: string;
                tmdbId: number;
                type: string;
                synopsis: string | null;
                releaseYear: number | null;
                runtime: number | null;
                posterUrl: string | null;
                trailerKey: string | null;
                tmdbRating: number | null;
                updatedAt: Date;
            }[];
            trendingForYou: any;
        };
    }>;
    submitFeedback(userId: string, dto: RecommendationFeedbackDto): Promise<{
        title: {
            id: string;
            name: string;
            tmdbId: number;
            type: string;
            synopsis: string | null;
            releaseYear: number | null;
            runtime: number | null;
            posterUrl: string | null;
            trailerKey: string | null;
            tmdbRating: number | null;
            updatedAt: Date;
        };
    } & {
        id: string;
        titleId: string;
        userId: string;
        createdAt: Date;
        action: string;
    }>;
    getMyFeedback(userId: string): Promise<({
        title: {
            id: string;
            name: string;
            tmdbId: number;
            type: string;
            synopsis: string | null;
            releaseYear: number | null;
            runtime: number | null;
            posterUrl: string | null;
            trailerKey: string | null;
            tmdbRating: number | null;
            updatedAt: Date;
        };
    } & {
        id: string;
        titleId: string;
        userId: string;
        createdAt: Date;
        action: string;
    })[]>;
    removeFeedback(userId: string, titleId: string): Promise<{
        message: string;
    }>;
}
