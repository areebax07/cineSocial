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
import { IsDateString, IsInt, IsOptional, Max, Min } from 'class-validator';
export class ListMessagesDto {
    limit = 30;
    before;
}
__decorate([
    ApiPropertyOptional({ default: 30, maximum: 100 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(100),
    __metadata("design:type", Number)
], ListMessagesDto.prototype, "limit", void 0);
__decorate([
    ApiPropertyOptional({
        example: '2026-11-25T10:00:00.000Z',
        description: 'Cursor: only return messages older than this. Use nextCursor from the previous response.',
    }),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], ListMessagesDto.prototype, "before", void 0);
//# sourceMappingURL=list-messages.dto.js.map