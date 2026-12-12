import { ScreeningsService } from './screenings.service.js';
import { NearbyCinemasDto } from './dto/nearby-cinemas.dto.js';
export declare class ScreeningsController {
    private readonly screeningsService;
    constructor(screeningsService: ScreeningsService);
    nearby(dto: NearbyCinemasDto): Promise<{
        count: any;
        items: any;
    }>;
}
