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
import { IsObject, IsUUID } from 'class-validator';
export class SignalDto {
    callId;
    to;
    sdp;
}
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], SignalDto.prototype, "callId", void 0);
__decorate([
    ApiProperty({ description: 'Recipient user id' }),
    IsUUID(),
    __metadata("design:type", String)
], SignalDto.prototype, "to", void 0);
__decorate([
    ApiProperty({ example: { type: 'offer', sdp: 'v=0...' }, description: 'RTCSessionDescriptionInit' }),
    IsObject(),
    __metadata("design:type", Object)
], SignalDto.prototype, "sdp", void 0);
//# sourceMappingURL=signal.dto.js.map