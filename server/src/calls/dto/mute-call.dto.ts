import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsUUID } from 'class-validator';

export class MuteCallDto {
  @ApiProperty()
  @IsUUID()
  callId: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  muted: boolean;
}