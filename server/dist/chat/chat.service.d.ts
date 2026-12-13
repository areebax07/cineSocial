import { PrismaService } from '../prisma/prisma.service.js';
import { TitlesService } from '../titles/titles.service.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { SendMessageDto } from './dto/send-message.dto.js';
import { UpdateMessageDto } from './dto/update-message.dto.js';
import { ListMessagesDto } from './dto/list-messages.dto.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
export declare class ChatService {
    private prisma;
    private titlesService;
    constructor(prisma: PrismaService, titlesService: TitlesService);
    validateUser(userId: string): Promise<string | null>;
    getConversationIds(userId: string): Promise<string[]>;
    private assertMember;
    private assertActiveUsers;
    private resolveSharedTitle;
    createConversation(userId: string, dto: CreateConversationDto): Promise<{
        conversation: {
            participants: ({
                user: {
                    id: string;
                    displayName: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                conversationId: string;
                joinedAt: Date;
            })[];
        } & {
            id: string;
            name: string | null;
            type: string;
            createdAt: Date;
        };
        created: boolean;
    }>;
    listConversations(userId: string, dto: PaginationQueryDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: {
            lastMessage: {
                sender: {
                    id: string;
                    displayName: string;
                    avatarUrl: string | null;
                };
                sharedTitle: {
                    id: string;
                    name: string;
                    tmdbId: number;
                    type: string;
                    releaseYear: number | null;
                    posterUrl: string | null;
                    tmdbRating: number | null;
                } | null;
            } & {
                id: string;
                body: string;
                conversationId: string;
                sentAt: Date;
                senderId: string;
                sharedTitleId: string | null;
                editedAt: Date | null;
            };
            participants: ({
                user: {
                    id: string;
                    displayName: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                conversationId: string;
                joinedAt: Date;
            })[];
            id: string;
            name: string | null;
            type: string;
            createdAt: Date;
        }[];
    }>;
    addParticipants(userId: string, conversationId: string, userIds: string[]): Promise<{
        conversation: {
            participants: ({
                user: {
                    id: string;
                    displayName: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                conversationId: string;
                joinedAt: Date;
            })[];
        } & {
            id: string;
            name: string | null;
            type: string;
            createdAt: Date;
        };
        addedUserIds: string[];
    }>;
    leaveConversation(userId: string, conversationId: string): Promise<{
        message: string;
    }>;
    getMessages(userId: string, conversationId: string, dto: ListMessagesDto): Promise<{
        items: ({
            sender: {
                id: string;
                displayName: string;
                avatarUrl: string | null;
            };
            sharedTitle: {
                id: string;
                name: string;
                tmdbId: number;
                type: string;
                releaseYear: number | null;
                posterUrl: string | null;
                tmdbRating: number | null;
            } | null;
        } & {
            id: string;
            body: string;
            conversationId: string;
            sentAt: Date;
            senderId: string;
            sharedTitleId: string | null;
            editedAt: Date | null;
        })[];
        nextCursor: string | null;
    }>;
    sendMessage(userId: string, dto: SendMessageDto): Promise<{
        sender: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
        sharedTitle: {
            id: string;
            name: string;
            tmdbId: number;
            type: string;
            releaseYear: number | null;
            posterUrl: string | null;
            tmdbRating: number | null;
        } | null;
    } & {
        id: string;
        body: string;
        conversationId: string;
        sentAt: Date;
        senderId: string;
        sharedTitleId: string | null;
        editedAt: Date | null;
    }>;
    private getOwnMessage;
    editMessage(userId: string, id: string, dto: UpdateMessageDto): Promise<{
        sender: {
            id: string;
            displayName: string;
            avatarUrl: string | null;
        };
        sharedTitle: {
            id: string;
            name: string;
            tmdbId: number;
            type: string;
            releaseYear: number | null;
            posterUrl: string | null;
            tmdbRating: number | null;
        } | null;
    } & {
        id: string;
        body: string;
        conversationId: string;
        sentAt: Date;
        senderId: string;
        sharedTitleId: string | null;
        editedAt: Date | null;
    }>;
    deleteMessage(userId: string, id: string): Promise<{
        id: string;
        conversationId: string;
    }>;
}
