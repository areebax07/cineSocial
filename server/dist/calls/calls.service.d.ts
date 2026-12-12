import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { StartCallDto } from './dto/start-call.dto.js';
import { ListCallsDto } from './dto/list-calls.dto.js';
export declare class CallsService implements OnModuleInit {
    private prisma;
    private active;
    constructor(prisma: PrismaService);
    onModuleInit(): Promise<void>;
    isInCall(callId: string, userId: string): boolean;
    private assertMember;
    private getLiveCall;
    private filterCallable;
    private finish;
    startCall(userId: string, dto: StartCallDto): Promise<{
        call: {
            participants: ({
                user: {
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                joinedAt: Date;
                leftAt: Date | null;
                isMuted: boolean;
                callId: string;
            })[];
        } & {
            type: string;
            id: string;
            status: string;
            conversationId: string;
            startedBy: string;
            startedAt: Date;
            endedAt: Date | null;
        };
        calleeIds: string[];
    }>;
    acceptCall(userId: string, callId: string): Promise<{
        call: {
            participants: ({
                user: {
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                joinedAt: Date;
                leftAt: Date | null;
                isMuted: boolean;
                callId: string;
            })[];
        } & {
            type: string;
            id: string;
            status: string;
            conversationId: string;
            startedBy: string;
            startedAt: Date;
            endedAt: Date | null;
        };
        peers: string[];
    }>;
    declineCall(userId: string, callId: string): Promise<{
        ended: boolean;
    }>;
    leaveCall(userId: string, callId: string): Promise<{
        ended: boolean;
    } | null>;
    setMuted(userId: string, callId: string, muted: boolean): Promise<{
        muted: boolean;
    }>;
    markMissedIfRinging(callId: string): Promise<{
        conversationId: string;
        userIds: string[];
    } | null>;
    history(userId: string, dto: ListCallsDto): Promise<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        items: ({
            participants: ({
                user: {
                    displayName: string;
                    id: string;
                    avatarUrl: string | null;
                };
            } & {
                userId: string;
                joinedAt: Date;
                leftAt: Date | null;
                isMuted: boolean;
                callId: string;
            })[];
            starter: {
                displayName: string;
                id: string;
                avatarUrl: string | null;
            };
        } & {
            type: string;
            id: string;
            status: string;
            conversationId: string;
            startedBy: string;
            startedAt: Date;
            endedAt: Date | null;
        })[];
    }>;
}
