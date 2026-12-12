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
import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
export class CreateCommentDto {
    reviewId;
    parentCommentId;
    body;
}
__decorate([
    ApiProperty({ example: 'b3b8c9d0-1234-5678-9abc-def012345678', description: 'Review being commented on' }),
    IsUUID(),
    __metadata("design:type", String)
], CreateCommentDto.prototype, "reviewId", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'c4c9d0e1-2345-6789-abcd-ef0123456789',
        description: 'Parent comment UUID when replying (must belong to the same review)',
    }),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateCommentDto.prototype, "parentCommentId", void 0);
__decorate([
    ApiProperty({ example: 'Totally agree, the ending hit hard.' }),
    IsString(),
    IsNotEmpty(),
    MaxLength(2000),
    __metadata("design:type", String)
], CreateCommentDto.prototype, "body", void 0);
//# sourceMappingURL=create-comment.dto.js.map