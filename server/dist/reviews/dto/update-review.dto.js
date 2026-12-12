var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, } from 'class-validator';
export class UpdateReviewDto {
    rating;
    body;
}
__decorate([
    ApiPropertyOptional({ example: 4, minimum: 1, maximum: 5 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(5),
    __metadata("design:type", Number)
], UpdateReviewDto.prototype, "rating", void 0);
__decorate([
    ApiPropertyOptional({ example: 'Rewatched it, still great.' }),
    IsOptional(),
    IsString(),
    IsNotEmpty(),
    MaxLength(5000),
    __metadata("design:type", String)
], UpdateReviewDto.prototype, "body", void 0);
//# sourceMappingURL=update-review.dto.js.map