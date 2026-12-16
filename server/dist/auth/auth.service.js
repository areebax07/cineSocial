var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ConflictException, Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(dto) {
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email.toLowerCase() },
        });
        if (existing) {
            throw new ConflictException('Email is already registered');
        }
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email.toLowerCase(),
                passwordHash,
                displayName: dto.displayName,
            },
        });
        const token = this.signToken(user.id, user.email);
        const { passwordHash: _, ...safeUser } = user;
        return {
            accessToken: token,
            user: safeUser,
        };
    }
    async login(dto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email.toLowerCase() },
        });
        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }
        const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!passwordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }
        const token = this.signToken(user.id, user.email);
        const { passwordHash: _, ...safeUser } = user;
        return {
            accessToken: token,
            user: safeUser,
        };
    }
    async googleLogin(googleUser) {
        if (!googleUser?.email) {
            throw new UnauthorizedException('Google account did not provide an email');
        }
        const normalizedEmail = googleUser.email.toLowerCase();
        let user = await this.prisma.user.findUnique({
            where: { email: normalizedEmail },
        });
        if (!user) {
            const randomPasswordHash = await bcrypt.hash(`google_${Date.now()}_${Math.random()}`, 10);
            user = await this.prisma.user.create({
                data: {
                    email: normalizedEmail,
                    passwordHash: randomPasswordHash,
                    displayName: googleUser.displayName,
                    avatarUrl: googleUser.avatarUrl || undefined,
                },
            });
        }
        const token = this.signToken(user.id, user.email);
        const isNewOnboarding = !user.favouriteGenres || user.favouriteGenres.length === 0;
        return { accessToken: token, isNewOnboarding };
    }
    signToken(userId, email) {
        return this.jwtService.sign({ sub: userId, email });
    }
};
AuthService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map