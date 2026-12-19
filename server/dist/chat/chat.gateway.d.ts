import { JwtService } from '@nestjs/jwt';
import { OnGatewayConnection } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service.js';
export declare class ChatGateway implements OnGatewayConnection {
    private jwtService;
    private chatService;
    server: Server;
    private readonly logger;
    private readonly validator;
    constructor(jwtService: JwtService, chatService: ChatService);
    handleConnection(client: Socket): Promise<void>;
    onSend(client: Socket, payload: unknown): Promise<{
        ok: boolean;
        error: any;
    } | {
        ok: boolean;
        message: {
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
    }>;
    private fail;
    notifyJoined(userIds: string[], conversation: {
        id: string;
    }): Promise<void>;
    notifyLeft(userId: string, conversationId: string): void;
    emitToConversation(conversationId: string, event: string, payload: unknown): void;
}
