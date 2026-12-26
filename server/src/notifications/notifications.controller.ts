import { Body, Controller, Get, Patch, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { NotificationsService } from './notifications.service.js';
import { UpdateNotificationSettingDto } from './dto/update-notification-setting.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get('settings')
  getSettings(@Req() req: { user: { id: string } }) {
    return this.notifications.getSettings(req.user.id);
  }

  @Patch('settings')
  upsertSetting(
    @Req() req: { user: { id: string } },
    @Body() dto: UpdateNotificationSettingDto,
  ) {
    return this.notifications.upsertSetting(req.user.id, dto);
  }

  @Put('settings')
  bulkUpsertSettings(
    @Req() req: { user: { id: string } },
    @Body() settings: UpdateNotificationSettingDto[],
  ) {
    return this.notifications.bulkUpsertSettings(req.user.id, settings);
  }
}