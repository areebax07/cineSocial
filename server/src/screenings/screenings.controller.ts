import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ScreeningsService } from './screenings.service.js';
import { NearbyCinemasDto } from './dto/nearby-cinemas.dto.js';

@ApiTags('Screenings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('screenings')
export class ScreeningsController {
  constructor(private readonly screeningsService: ScreeningsService) {}

  @Get('nearby')
  @ApiOperation({ summary: 'Find nearby cinemas (Google Places), closest first' })
  nearby(@Query() dto: NearbyCinemasDto) {
    return this.screeningsService.findNearby(dto);
  }
}