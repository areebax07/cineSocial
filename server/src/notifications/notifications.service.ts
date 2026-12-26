import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateNotificationSettingDto } from './dto/update-notification-setting.dto.js';
export const DEFAULT_NOTIFICATION_EVENTS = [
  'message',
  'call',
  'missed_call',
  'review',
  'comment',
  'follow',
];

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings(userId: string) {
    const existing = await this.prisma.notificationSetting.findMany({
      where: { userId },
      orderBy: [{ eventType: 'asc' }, { channel: 'asc' }],
    });

    if (existing.length > 0) return existing;

    // Return sensible defaults for first-time users without forcing extra rows
    return DEFAULT_NOTIFICATION_EVENTS.map((eventType) => ({
      id: `default-${eventType}-in_app`,
      userId,
      eventType,
      channel: 'in_app',
      isEnabled: true,
    }));
  }

  async upsertSetting(userId: string, dto: UpdateNotificationSettingDto) {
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

  async bulkUpsertSettings(
    userId: string,
    settings: UpdateNotificationSettingDto[],
  ) {
    return Promise.all(settings.map((s) => this.upsertSetting(userId, s)));
  }

  async isEventEnabled(
    userId: string,
    eventType: string,
    channel = 'in_app',
  ): Promise<boolean> {
    const setting = await this.prisma.notificationSetting.findFirst({
      where: { userId, eventType, channel },
    });
    // Default to true if the user hasn't explicitly disabled it
    return setting ? setting.isEnabled : true;
  }
}