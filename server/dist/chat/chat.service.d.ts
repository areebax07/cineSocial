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
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                joinedAt: Date;
                conversationId: string;
            })[];
        } & {
            type: string;
            id: string;
            createdAt: Date;
            name: string | null;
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
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
                sharedTitle: {
                    type: string;
                    id: string;
                    name: string;
                    tmdbId: number;
                    releaseYear: number | null;
                    posterUrl: string | null;
                    tmdbRating: number | null;
                } | null;
            } & {
                id: string;
                body: string;
                sentAt: Date;
                editedAt: Date | null;
                conversationId: string;
                senderId: string;
                sharedTitleId: string | null;
            };
            participants: ({
                user: {
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                joinedAt: Date;
                conversationId: string;
            })[];
            type: string;
            id: string;
            createdAt: Date;
            name: string | null;
        }[];
    }>;
    addParticipants(userId: string, conversationId: string, userIds: string[]): Promise<{
        conversation: {
            participants: ({
                user: {
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                joinedAt: Date;
                conversationId: string;
            })[];
        } & {
            type: string;
            id: string;
            createdAt: Date;
            name: string | null;
        };
        addedUserIds: string[];
    }>;
    leaveConversation(userId: string, conversationId: string): Promise<{
        message: string;
    }>;
    getMessages(userId: string, conversationId: string, dto: ListMessagesDto): Promise<{
        items: ({
            sender: {
                displayName: string;
                id: string;
                avatarUrl: string | null;
            };
            sharedTitle: {
                type: string;
                id: string;
                name: string;
                tmdbId: number;
                releaseYear: number | null;
                posterUrl: string | null;
                tmdbRating: number | null;
            } | null;
        } & {
            id: string;
            body: string;
            sentAt: Date;
            editedAt: Date | null;
            conversationId: string;
            senderId: string;
            sharedTitleId: string | null;
        })[];
        nextCursor: string | null;
    }>;
    sendMessage(userId: string, dto: SendMessageDto): Promise<{
        sender: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
        sharedTitle: {
            type: string;
            id: string;
            name: string;
            tmdbId: number;
            releaseYear: number | null;
            posterUrl: string | null;
            tmdbRating: number | null;
        } | null;
    } & {
        id: string;
        body: string;
        sentAt: Date;
        editedAt: Date | null;
        conversationId: string;
        senderId: string;
        sharedTitleId: string | null;
    }>;
    private getOwnMessage;
    editMessage(userId: string, id: string, dto: UpdateMessageDto): Promise<{
        sender: {
            displayName: string;
            id: string;
            avatarUrl: string | null;
        };
        sharedTitle: {
            type: string;
            id: string;
            name: string;
            tmdbId: number;
            releaseYear: number | null;
            posterUrl: string | null;
            tmdbRating: number | null;
        } | null;
    } & {
        id: string;
        body: string;
        sentAt: Date;
        editedAt: Date | null;
        conversationId: string;
        senderId: string;
        sharedTitleId: string | null;
    }>;
    deleteMessage(userId: string, id: string): Promise<{
        id: string;
        conversationId: string;
    }>;
}
