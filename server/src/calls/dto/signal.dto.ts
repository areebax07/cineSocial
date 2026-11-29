import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsUUID } from 'class-validator';

// Used by call:offer and call:answer
export class SignalDto {
  @ApiProperty()
  @IsUUID()
  callId: string;

  @ApiProperty({ description: 'Recipient user id' })
  @IsUUID()
  to: string;

  @ApiProperty({ example: { type: 'offer', sdp: 'v=0...' }, description: 'RTCSessionDescriptionInit' })
  @IsObject()
  sdp: Record<string, any>;
}