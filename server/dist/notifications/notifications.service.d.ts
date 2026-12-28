import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateNotificationSettingDto } from './dto/update-notification-setting.dto.js';
export declare const DEFAULT_NOTIFICATION_EVENTS: string[];
export declare class NotificationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSettings(userId: string): Promise<{
        id: string;
        userId: string;
        eventType: string;
        channel: string;
        isEnabled: boolean;
    }[]>;
    upsertSetting(userId: string, dto: UpdateNotificationSettingDto): Promise<{
        id: string;
        userId: string;
        eventType: string;
        channel: string;
        isEnabled: boolean;
    }>;
    bulkUpsertSettings(userId: string, settings: UpdateNotificationSettingDto[]): Promise<{
        id: string;
        userId: string;
        eventType: string;
        channel: string;
        isEnabled: boolean;
    }[]>;
    isEventEnabled(userId: string, eventType: string, channel?: string): Promise<boolean>;
}
