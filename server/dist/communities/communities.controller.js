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
import { CommunitiesService } from './communities.service.js';
import { CreateCommunityDto } from './dto/create-community.dto.js';
import { UpdateCommunityDto } from './dto/update-community.dto.js';
import { ListCommunitiesDto } from './dto/list-communities.dto.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
let CommunitiesController = class CommunitiesController {
    communitiesService;
    constructor(communitiesService) {
        this.communitiesService = communitiesService;
    }
    create(req, dto) {
        return this.communitiesService.create(req.user.id, dto);
    }
    findAll(req, dto) {
        return this.communitiesService.findAll(req.user.id, dto);
    }
    findOne(req, id) {
        return this.communitiesService.findOne(req.user.id, id);
    }
    update(req, id, dto) {
        return this.communitiesService.update(req.user.id, id, dto);
    }
    remove(req, id) {
        return this.communitiesService.remove(req.user.id, id);
    }
    join(req, id) {
        return this.communitiesService.join(req.user.id, id);
    }
    leave(req, id) {
        return this.communitiesService.leave(req.user.id, id);
    }
    members(id, dto) {
        return this.communitiesService.getMembers(id, dto);
    }
    updateRole(req, id, userId, dto) {
        return this.communitiesService.updateMemberRole(req.user.id, id, userId, dto);
    }
    createPost(req, id, dto) {
        return this.communitiesService.createPost(req.user.id, id, dto);
    }
    listPosts(id, dto) {
        return this.communitiesService.listPosts(id, dto);
    }
    getPost(id, postId) {
        return this.communitiesService.getOnePost(id, postId);
    }
    updatePost(req, id, postId, dto) {
        return this.communitiesService.updatePost(req.user.id, id, postId, dto);
    }
    removePost(req, id, postId) {
        return this.communitiesService.removePost(req.user.id, id, postId);
    }
};
__decorate([
    Post(),
    ApiOperation({ summary: 'Create a film club (you become its owner)' }),
    __param(0, Req()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateCommunityDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "create", null);
__decorate([
    Get(),
    ApiOperation({ summary: 'List/search communities (paginated)' }),
    __param(0, Req()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ListCommunitiesDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    ApiOperation({ summary: 'Get community details, counts and your role' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "findOne", null);
__decorate([
    Patch(':id'),
    ApiOperation({ summary: 'Edit name/description (owner only)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, UpdateCommunityDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "update", null);
__decorate([
    Delete(':id'),
    ApiOperation({ summary: 'Delete community with its members and posts (owner only)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "remove", null);
__decorate([
    Post(':id/join'),
    ApiOperation({ summary: 'Join a community (repeat calls are harmless)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "join", null);
__decorate([
    Delete(':id/leave'),
    ApiOperation({ summary: 'Leave a community (owner must transfer ownership or delete)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "leave", null);
__decorate([
    Get(':id/members'),
    ApiOperation({ summary: 'List members with roles (paginated)' }),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "members", null);
__decorate([
    Patch(':id/members/:userId/role'),
    ApiOperation({ summary: 'Set a member role, or transfer ownership (owner only)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Param('userId', ParseUUIDPipe)),
    __param(3, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, UpdateMemberRoleDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "updateRole", null);
__decorate([
    Post(':id/posts'),
    ApiOperation({ summary: 'Start a discussion thread (members only)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, CreatePostDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "createPost", null);
__decorate([
    Get(':id/posts'),
    ApiOperation({ summary: 'List discussion threads, newest first (paginated)' }),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "listPosts", null);
__decorate([
    Get(':id/posts/:postId'),
    ApiOperation({ summary: 'Get a single discussion thread' }),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Param('postId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "getPost", null);
__decorate([
    Patch(':id/posts/:postId'),
    ApiOperation({ summary: 'Edit your own post' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Param('postId', ParseUUIDPipe)),
    __param(3, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, UpdatePostDto]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "updatePost", null);
__decorate([
    Delete(':id/posts/:postId'),
    ApiOperation({ summary: 'Delete a post (author, moderator or owner)' }),
    __param(0, Req()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Param('postId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], CommunitiesController.prototype, "removePost", null);
CommunitiesController = __decorate([
    ApiTags('Communities'),
    ApiBearerAuth(),
    UseGuards(JwtAuthGuard),
    Controller('communities'),
    __metadata("design:paramtypes", [CommunitiesService])
], CommunitiesController);
export { CommunitiesController };
//# sourceMappingURL=communities.controller.js.map