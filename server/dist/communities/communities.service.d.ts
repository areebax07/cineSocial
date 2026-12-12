import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCommunityDto } from './dto/create-community.dto.js';
import { UpdateCommunityDto } from './dto/update-community.dto.js';
import { ListCommunitiesDto } from './dto/list-communities.dto.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
export declare class CommunitiesService {
    private prisma;
    constructor(prisma: PrismaService);
    private getCommunity;
    private getMembership;
    private assertOwner;
    private page;
    create(userId: string, dto: CreateCommunityDto): Promise<{
        _count: {
            members: number;
            posts: number;
        };
    } & {
        description: string | null;
        id: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
    findAll(userId: string, dto: ListCommunitiesDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            isMember: boolean;
            myRole: string;
            _count: {
                members: number;
                posts: number;
            };
            description: string | null;
            id: string;
            createdAt: Date;
            name: string;
            ownerId: string;
        }[];
    }>;
    findOne(userId: string, id: string): Promise<{
        isMember: boolean;
        myRole: string;
        _count: {
            members: number;
            posts: number;
        };
        owner: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
        description: string | null;
        id: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
    update(userId: string, id: string, dto: UpdateCommunityDto): Promise<{
        description: string | null;
        id: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
    remove(userId: string, id: string): Promise<{
        message: string;
    }>;
    join(userId: string, id: string): Promise<{
        joined: boolean;
        role: string;
    }>;
    leave(userId: string, id: string): Promise<{
        left: boolean;
    }>;
    getMembers(id: string, dto: PaginationQueryDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            role: string;
            joinedAt: Date;
            displayName: string;
            id: string;
            avatarUrl: string | null;
        }[];
    }>;
    updateMemberRole(actorId: string, id: string, targetId: string, dto: UpdateMemberRoleDto): Promise<{
        userId: string;
        role: string;
    }>;
    createPost(userId: string, id: string, dto: CreatePostDto): Promise<{
        author: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
    } & {
        title: string;
        id: string;
        createdAt: Date;
        body: string;
        communityId: string;
        authorId: string;
    }>;
    listPosts(id: string, dto: PaginationQueryDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: ({
            author: {
                displayName: string;
                id: string;
                avatarUrl: string | null;
            };
        } & {
            title: string;
            id: string;
            createdAt: Date;
            body: string;
            communityId: string;
            authorId: string;
        })[];
    }>;
    private getPost;
    getOnePost(id: string, postId: string): Promise<{
        author: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
    } & {
        title: string;
        id: string;
        createdAt: Date;
        body: string;
        communityId: string;
        authorId: string;
    }>;
    updatePost(userId: string, id: string, postId: string, dto: UpdatePostDto): Promise<{
        author: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
    } & {
        title: string;
        id: string;
        createdAt: Date;
        body: string;
        communityId: string;
        authorId: string;
    }>;
    removePost(userId: string, id: string, postId: string): Promise<{
        message: string;
    }>;
}
