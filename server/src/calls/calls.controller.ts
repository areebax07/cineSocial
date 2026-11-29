import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CallsService } from './calls.service.js';
import { ListCallsDto } from './dto/list-calls.dto.js';

@ApiTags('Calls')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('calls')
export class CallsController {
  constructor(private readonly callsService: CallsService) {}

  @Get()
  @ApiOperation({
    summary: 'Call history for a conversation (type, status, participants), newest first',
  })
  history(@Req() req: any, @Query() dto: ListCallsDto) {
    return this.callsService.history(req.user.id, dto);
  }
}