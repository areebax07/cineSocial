var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';
export class NearbyCinemasDto {
    lat;
    lng;
    radius = 5000;
    limit = 20;
}
__decorate([
    ApiProperty({ example: 33.5651, description: 'Latitude' }),
    Type(() => Number),
    IsNumber(),
    Min(-90),
    Max(90),
    __metadata("design:type", Number)
], NearbyCinemasDto.prototype, "lat", void 0);
__decorate([
    ApiProperty({ example: 73.0169, description: 'Longitude' }),
    Type(() => Number),
    IsNumber(),
    Min(-180),
    Max(180),
    __metadata("design:type", Number)
], NearbyCinemasDto.prototype, "lng", void 0);
__decorate([
    ApiPropertyOptional({ default: 5000, description: 'Search radius in meters (max 50000)' }),
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    Min(100),
    Max(50000),
    __metadata("design:type", Number)
], NearbyCinemasDto.prototype, "radius", void 0);
__decorate([
    ApiPropertyOptional({ default: 20, maximum: 20 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(20),
    __metadata("design:type", Number)
], NearbyCinemasDto.prototype, "limit", void 0);
//# sourceMappingURL=nearby-cinemas.dto.js.map