import { CommentsService } from './comments.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { ListCommentsDto } from './dto/list-comments.dto.js';
export declare class CommentsController {
    private readonly commentsService;
    constructor(commentsService: CommentsService);
    create(req: any, dto: CreateCommentDto): Promise<{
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
    update(req: any, id: string, dto: UpdateCommentDto): Promise<{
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
    remove(req: any, id: string): Promise<{
        message: string;
    }>;
}
