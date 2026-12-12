import { NearbyCinemasDto } from './dto/nearby-cinemas.dto.js';
export declare class ScreeningsService {
    findNearby(dto: NearbyCinemasDto): Promise<{
        count: any;
        items: any;
    }>;
}
