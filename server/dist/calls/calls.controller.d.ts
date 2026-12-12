import { CallsService } from './calls.service.js';
import { ListCallsDto } from './dto/list-calls.dto.js';
export declare class CallsController {
    private readonly callsService;
    constructor(callsService: CallsService);
    history(req: any, dto: ListCallsDto): Promise<{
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
