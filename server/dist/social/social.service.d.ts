import { PrismaService } from '../prisma/prisma.service.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
import { SearchUsersDto } from './dto/search-users.dto.js';
import { FeedQueryDto } from './dto/feed-query.dto.js';
export declare class SocialService {
    private prisma;
    constructor(prisma: PrismaService);
    private assertActiveUser;
    private followedSet;
    follow(followerId: string, targetId: string): Promise<{
        following: boolean;
        followerCount: number;
    }>;
    unfollow(followerId: string, targetId: string): Promise<{
        following: boolean;
        followerCount: number;
    }>;
    getFollowers(userId: string, viewerId: string, dto: PaginationQueryDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            followedAt: Date;
            isFollowedByMe: boolean;
            displayName: string;
            id: string;
            bio: string | null;
            avatarUrl: string | null;
        }[];
    }>;
    getFollowing(userId: string, viewerId: string, dto: PaginationQueryDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            followedAt: Date;
            isFollowedByMe: boolean;
            displayName: string;
            id: string;
            bio: string | null;
            avatarUrl: string | null;
        }[];
    }>;
    searchUsers(viewerId: string, dto: SearchUsersDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            isFollowing: boolean;
            displayName: string;
            id: string;
            bio: string | null;
            avatarUrl: string | null;
            favouriteGenres: string[];
        }[];
    }>;
    getFeed(userId: string, dto: FeedQueryDto): Promise<{
        items: ({
            type: "review";
            id: string;
            createdAt: Date;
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
                releaseYear: number | null;
                posterUrl: string | null;
            };
            rating: number;
            body: string;
            likeCount: number;
            commentCount: number;
        } | {
            type: "watchlist";
            id: string;
            createdAt: Date;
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
                releaseYear: number | null;
                posterUrl: string | null;
            };
            status: string;
        })[];
        nextCursor: string | null;
    }>;
    suggestTitle(senderId: string, recipientId: string, titleId: string, note?: string): Promise<{
        id: string;
        body: string;
        sentAt: Date;
        editedAt: Date | null;
        conversationId: string;
        senderId: string;
        sharedTitleId: string | null;
    }>;
}
