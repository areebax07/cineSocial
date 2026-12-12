import { CommunitiesService } from './communities.service.js';
import { CreateCommunityDto } from './dto/create-community.dto.js';
import { UpdateCommunityDto } from './dto/update-community.dto.js';
import { ListCommunitiesDto } from './dto/list-communities.dto.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
export declare class CommunitiesController {
    private readonly communitiesService;
    constructor(communitiesService: CommunitiesService);
    create(req: any, dto: CreateCommunityDto): Promise<{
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
    findAll(req: any, dto: ListCommunitiesDto): Promise<{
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
    findOne(req: any, id: string): Promise<{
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
    update(req: any, id: string, dto: UpdateCommunityDto): Promise<{
        description: string | null;
        id: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
    remove(req: any, id: string): Promise<{
        message: string;
    }>;
    join(req: any, id: string): Promise<{
        joined: boolean;
        role: string;
    }>;
    leave(req: any, id: string): Promise<{
        left: boolean;
    }>;
    members(id: string, dto: PaginationQueryDto): Promise<{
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
    updateRole(req: any, id: string, userId: string, dto: UpdateMemberRoleDto): Promise<{
        userId: string;
        role: string;
    }>;
    createPost(req: any, id: string, dto: CreatePostDto): Promise<{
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
    getPost(id: string, postId: string): Promise<{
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
    updatePost(req: any, id: string, postId: string, dto: UpdatePostDto): Promise<{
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
    removePost(req: any, id: string, postId: string): Promise<{
        message: string;
    }>;
}
