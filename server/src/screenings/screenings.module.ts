import { Module } from '@nestjs/common';
import { ScreeningsService } from './screenings.service.js';
import { ScreeningsController } from './screenings.controller.js';

@Module({
  controllers: [ScreeningsController],
  providers: [ScreeningsService],
})
export class ScreeningsModule {}