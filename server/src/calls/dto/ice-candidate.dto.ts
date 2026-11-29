import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsUUID } from 'class-validator';

export class IceCandidateDto {
  @ApiProperty()
  @IsUUID()
  callId: string;

  @ApiProperty({ description: 'Recipient user id' })
  @IsUUID()
  to: string;

  @ApiProperty({ description: 'RTCIceCandidateInit' })
  @IsObject()
  candidate: Record<string, any>;
}