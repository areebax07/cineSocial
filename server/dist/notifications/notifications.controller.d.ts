import { NotificationsService } from './notifications.service.js';
import { UpdateNotificationSettingDto } from './dto/update-notification-setting.dto.js';
export declare class NotificationsController {
    private readonly notifications;
    constructor(notifications: NotificationsService);
    getSettings(req: {
        user: {
            id: string;
        };
    }): Promise<{
        id: string;
        userId: string;
        eventType: string;
        channel: string;
        isEnabled: boolean;
    }[]>;
    upsertSetting(req: {
        user: {
            id: string;
        };
    }, dto: UpdateNotificationSettingDto): Promise<{
        id: string;
        userId: string;
        eventType: string;
        channel: string;
        isEnabled: boolean;
    }>;
    bulkUpsertSettings(req: {
        user: {
            id: string;
        };
    }, settings: UpdateNotificationSettingDto[]): Promise<{
        id: string;
        userId: string;
        eventType: string;
        channel: string;
        isEnabled: boolean;
    }[]>;
}
