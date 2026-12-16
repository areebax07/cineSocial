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
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query, Req, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { SocialService } from './social.service.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
import { SearchUsersDto } from './dto/search-users.dto.js';
import { FeedQueryDto } from './dto/feed-query.dto.js';
let SocialController = class SocialController {
    socialService;
    constructor(socialService) {
        this.socialService = socialService;
    }
    follow(req, userId) {
        return this.socialService.follow(req.user.id, userId);
    }
    unfollow(req, userId) {
        return this.socialService.unfollow(req.user.id, userId);
    }
    search(req, dto) {
        return this.socialService.searchUsers(req.user.id, dto);
    }
    followers(req, userId, dto) {
        return this.socialService.getFollowers(userId, req.user.id, dto);
    }
    following(req, userId, dto) {
        return this.socialService.getFollowing(userId, req.user.id, dto);
    }
    feed(req, dto) {
        return this.socialService.getFeed(req.user.id, dto);
    }
    suggest(req, body) {
        return this.socialService.suggestTitle(req.user.id, body.recipientId, body.titleId, body.note);
    }
};
__decorate([
    Post('follow/:userId'),
    ApiOperation({ summary: 'Follow a user (repeat calls are harmless; self-follow returns 400)' }),
    __param(0, Req()),
    __param(1, Param('userId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "follow", null);
__decorate([
    Delete('follow/:userId'),
    ApiOperation({ summary: 'Unfollow a user (idempotent)' }),
    __param(0, Req()),
    __param(1, Param('userId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "unfollow", null);
__decorate([
    Get('users/search'),
    ApiOperation({ summary: 'Search active users by display name' }),
    __param(0, Req()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, SearchUsersDto]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "search", null);
__decorate([
    Get('users/:userId/followers'),
    ApiOperation({ summary: 'Paginated followers of a user' }),
    __param(0, Req()),
    __param(1, Param('userId', ParseUUIDPipe)),
    __param(2, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "followers", null);
__decorate([
    Get('users/:userId/following'),
    ApiOperation({ summary: 'Paginated list of users a user follows' }),
    __param(0, Req()),
    __param(1, Param('userId', ParseUUIDPipe)),
    __param(2, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "following", null);
__decorate([
    Get('feed'),
    ApiOperation({
        summary: "Friends' recent reviews and watchlist activity, newest first (cursor pagination)",
    }),
    __param(0, Req()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, FeedQueryDto]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "feed", null);
__decorate([
    Post('suggest'),
    ApiOperation({ summary: 'Suggest a title to a friend via direct message' }),
    __param(0, Req()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "suggest", null);
SocialController = __decorate([
    ApiTags('Social'),
    ApiBearerAuth(),
    UseGuards(JwtAuthGuard),
    Controller('social'),
    __metadata("design:paramtypes", [SocialService])
], SocialController);
export { SocialController };
//# sourceMappingURL=social.controller.js.map