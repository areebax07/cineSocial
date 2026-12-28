var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
export const DEFAULT_NOTIFICATION_EVENTS = [
    'message',
    'call',
    'missed_call',
    'review',
    'comment',
    'follow',
];
let NotificationsService = class NotificationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSettings(userId) {
        const existing = await this.prisma.notificationSetting.findMany({
            where: { userId },
            orderBy: [{ eventType: 'asc' }, { channel: 'asc' }],
        });
        if (existing.length > 0)
            return existing;
        return DEFAULT_NOTIFICATION_EVENTS.map((eventType) => ({
            id: `default-${eventType}-in_app`,
            userId,
            eventType,
            channel: 'in_app',
            isEnabled: true,
        }));
    }
    async upsertSetting(userId, dto) {
        const channel = dto.channel ?? 'in_app';
        const existing = await this.prisma.notificationSetting.findFirst({
            where: {
                userId,
                eventType: dto.eventType,
                channel,
            },
        });
        if (existing) {
            return this.prisma.notificationSetting.update({
                where: { id: existing.id },
                data: { isEnabled: dto.isEnabled },
            });
        }
        return this.prisma.notificationSetting.create({
            data: {
                userId,
                eventType: dto.eventType,
                channel,
                isEnabled: dto.isEnabled,
            },
        });
    }
    async bulkUpsertSettings(userId, settings) {
        return Promise.all(settings.map((s) => this.upsertSetting(userId, s)));
    }
    async isEventEnabled(userId, eventType, channel = 'in_app') {
        const setting = await this.prisma.notificationSetting.findFirst({
            where: { userId, eventType, channel },
        });
        return setting ? setting.isEnabled : true;
    }
};
NotificationsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], NotificationsService);
export { NotificationsService };
//# sourceMappingURL=notifications.service.js.map