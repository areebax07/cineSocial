export declare class LivekitService {
    createToken(callId: string, userId: string): Promise<{
        url: string;
        room: string;
        token: string;
    }>;
}
