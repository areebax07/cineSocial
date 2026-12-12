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
    }>;
    listConversations(req: any, dto: PaginationQueryDto): Promise<{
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
                conversationId: string;
                sharedTitleId: string | null;
                sentAt: Date;
                senderId: string;
                editedAt: Date | null;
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
    addParticipants(req: any, id: string, dto: AddParticipantsDto): Promise<{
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
    }>;
    leave(req: any, id: string): Promise<{
        message: string;
    }>;
    messages(req: any, id: string, dto: ListMessagesDto): Promise<{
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
            conversationId: string;
            sharedTitleId: string | null;
            sentAt: Date;
            senderId: string;
            editedAt: Date | null;
        })[];
        nextCursor: string | null;
    }>;
    editMessage(req: any, id: string, dto: UpdateMessageDto): Promise<{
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
        conversationId: string;
        sharedTitleId: string | null;
        sentAt: Date;
        senderId: string;
        editedAt: Date | null;
    }>;
    deleteMessage(req: any, id: string): Promise<{
        message: string;
    }>;
}
