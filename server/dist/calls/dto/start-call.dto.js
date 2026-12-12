var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsUUID } from 'class-validator';
export class StartCallDto {
    conversationId;
    type;
}
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], StartCallDto.prototype, "conversationId", void 0);
__decorate([
    ApiProperty({ example: 'video', enum: ['voice', 'video', 'screen'] }),
    IsIn(['voice', 'video', 'screen']),
    __metadata("design:type", String)
], StartCallDto.prototype, "type", void 0);
//# sourceMappingURL=start-call.dto.js.map