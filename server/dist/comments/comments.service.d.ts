import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { ListCommentsDto } from './dto/list-comments.dto.js';
export declare class CommentsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, dto: CreateCommentDto): Promise<{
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
    findAll(dto: ListCommentsDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: any[];
    }>;
    update(userId: string, id: string, dto: UpdateCommentDto): Promise<{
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
    remove(userId: string, id: string): Promise<{
        message: string;
    }>;
    private assertOwner;
}
