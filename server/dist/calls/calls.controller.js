var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CallsService } from './calls.service.js';
import { ListCallsDto } from './dto/list-calls.dto.js';
let CallsController = class CallsController {
    callsService;
    constructor(callsService) {
        this.callsService = callsService;
    }
    history(req, dto) {
        return this.callsService.history(req.user.id, dto);
    }
};
__decorate([
    Get(),
    ApiOperation({
        summary: 'Call history for a conversation (type, status, participants), newest first',
    }),
    __param(0, Req()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ListCallsDto]),
    __metadata("design:returntype", void 0)
], CallsController.prototype, "history", null);
CallsController = __decorate([
    ApiTags('Calls'),
    ApiBearerAuth(),
    UseGuards(JwtAuthGuard),
    Controller('calls'),
    __metadata("design:paramtypes", [CallsService])
], CallsController);
export { CallsController };
//# sourceMappingURL=calls.controller.js.map