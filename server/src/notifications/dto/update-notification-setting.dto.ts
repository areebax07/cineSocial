import { IsBoolean, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateNotificationSettingDto {
  @IsString()
  @MaxLength(64)
  eventType: string;

  @IsOptional()
  @IsIn(['in_app', 'email', 'push'])
  channel?: string = 'in_app';

  @IsBoolean()
  isEnabled: boolean;
}