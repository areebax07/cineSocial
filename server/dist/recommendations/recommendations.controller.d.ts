import { RecommendationsService } from './recommendations.service.js';
import { RecommendationFeedbackDto } from './dto/recommendation-feedback.dto.js';
export declare class RecommendationsController {
    private readonly recommendationsService;
    constructor(recommendationsService: RecommendationsService);
    getRecommendations(req: any): Promise<{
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
    submitFeedback(req: any, dto: RecommendationFeedbackDto): Promise<{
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
    getMyFeedback(req: any): Promise<({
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
    removeFeedback(req: any, titleId: string): Promise<{
        message: string;
    }>;
}
