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
import { IsIn, IsInt, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
export class SendMessageDto {
    conversationId;
    body;
    sharedTitleId;
    tmdbId;
    type;
}
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], SendMessageDto.prototype, "conversationId", void 0);
__decorate([
    ApiPropertyOptional({ example: 'You have to watch this!', description: 'Optional if a title is shared' }),
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", String)
], SendMessageDto.prototype, "body", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Share a title already cached in CineSocial' }),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], SendMessageDto.prototype, "sharedTitleId", void 0);
__decorate([
    ApiPropertyOptional({ example: 157336, description: 'Share a TMDB title (auto-cached); needs type' }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    __metadata("design:type", Number)
], SendMessageDto.prototype, "tmdbId", void 0);
__decorate([
    ApiPropertyOptional({ example: 'movie', enum: ['movie', 'tv'] }),
    IsOptional(),
    IsIn(['movie', 'tv']),
    __metadata("design:type", String)
], SendMessageDto.prototype, "type", void 0);
//# sourceMappingURL=send-message.dto.js.map