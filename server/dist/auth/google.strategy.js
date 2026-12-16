var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';
let GoogleStrategy = class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor() {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID || 'missing-google-client-id',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'missing-google-client-secret',
            callbackURL: process.env.GOOGLE_CALLBACK_URL ||
                'http://localhost:3000/api/auth/google/callback',
            scope: ['email', 'profile'],
        });
    }
    async validate(_accessToken, _refreshToken, profile, done) {
        const { emails, displayName, photos } = profile;
        const user = {
            email: emails?.[0]?.value,
            displayName: displayName || emails?.[0]?.value?.split('@')[0] || 'Cinephile',
            avatarUrl: photos?.[0]?.value || null,
        };
        done(null, user);
    }
};
GoogleStrategy = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], GoogleStrategy);
export { GoogleStrategy };
//# sourceMappingURL=google.strategy.js.map