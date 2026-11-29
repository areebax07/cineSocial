import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsUUID } from 'class-validator';

export class StartCallDto {
  @ApiProperty()
  @IsUUID()
  conversationId: string;

  @ApiProperty({ example: 'video', enum: ['voice', 'video', 'screen'] })
  @IsIn(['voice', 'video', 'screen'])
  type: 'voice' | 'video' | 'screen';
}