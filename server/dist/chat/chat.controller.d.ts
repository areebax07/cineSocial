import { ChatService } from './chat.service.js';
import { ChatGateway } from './chat.gateway.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { AddParticipantsDto } from './dto/add-participants.dto.js';
import { UpdateMessageDto } from './dto/update-message.dto.js';
import { ListMessagesDto } from './dto/list-messages.dto.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
export declare class ChatController {
    private readonly chatService;
    private readonly chatGateway;
    constructor(chatService: ChatService, chatGateway: ChatGateway);
    createConversation(req: any, dto: CreateConversationDto): Promise<{
        created: boolean;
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
    }>;
    listConversations(req: any, dto: PaginationQueryDto): Promise<{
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
    addParticipants(req: any, id: string, dto: AddParticipantsDto): Promise<{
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
    }>;
    leave(req: any, id: string): Promise<{
        message: string;
    }>;
    messages(req: any, id: string, dto: ListMessagesDto): Promise<{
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
    editMessage(req: any, id: string, dto: UpdateMessageDto): Promise<{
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
    deleteMessage(req: any, id: string): Promise<{
        message: string;
    }>;
}
