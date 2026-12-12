export declare class CreateReviewDto {
    titleId?: string;
    tmdbId?: number;
    type?: 'movie' | 'tv';
    rating: number;
    body: string;
}
