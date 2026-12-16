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
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { ListReviewsDto } from './dto/list-reviews.dto.js';
let ReviewsController = class ReviewsController {
    reviewsService;
    constructor(reviewsService) {
        this.reviewsService = reviewsService;
    }
    create(req, dto) {
        return this.reviewsService.create(req.user.id, dto);
    }
    findAll(dto, req) {
        return this.reviewsService.findAll(dto, req.user.id);
    }
    findOne(id, req) {
        return this.reviewsService.findOne(id, req.user.id);
    }
    update(req, id, dto) {
        return this.reviewsService.update(req.user.id, id, dto);
    }
    remove(req, id) {
        return this.reviewsService.remove(req.user.id, id);
    }
    toggleLike(req, id) {
        return this.reviewsService.toggleLike(req.user.id, id);
    }
    addComment(req, id, payload) {
        return this.reviewsService.addComment(req.user.id, id, payload.body ?? payload.content ?? '');
    }
    removeComment(req, id, commentId) {
        return this.reviewsService.removeComment(req.user.id, id, commentId);
    }
};
__decorate([
    Post(),
    ApiOperation({
        summary: 'Create a 1-5 star review (by titleId or tmdbId + type); one per user per title',
    }),
    __param(0, Req()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateReviewDto]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "create", null);
__decorate([
    Get(),
    ApiOperation({ summary: 'List reviews (paginated), filter by titleId and/or userId' }),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ListReviewsDto, Object]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    ApiOperation({ summary: 'Get a single review' }),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "findOne", null);
__decorate([
    Patch(':id'),
    ApiOperation({ summary: 'Update your own review (rating and/or body)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, UpdateReviewDto]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "update", null);
__decorate([
    Delete(':id'),
    ApiOperation({ summary: 'Delete your own review' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "remove", null);
__decorate([
    Post(':id/like'),
    ApiOperation({ summary: 'Toggle like/unlike on a review' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "toggleLike", null);
__decorate([
    Post(':id/comments'),
    ApiOperation({ summary: 'Add a comment/reply to a review' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "addComment", null);
__decorate([
    Delete(':id/comments/:commentId'),
    ApiOperation({ summary: 'Delete your own comment on a review' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Param('commentId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "removeComment", null);
ReviewsController = __decorate([
    ApiTags('Reviews'),
    ApiBearerAuth(),
    UseGuards(JwtAuthGuard),
    Controller('reviews'),
    __metadata("design:paramtypes", [ReviewsService])
], ReviewsController);
export { ReviewsController };
//# sourceMappingURL=reviews.controller.js.map