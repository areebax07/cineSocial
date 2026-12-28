var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { AccessToken } from 'livekit-server-sdk';
let LivekitService = class LivekitService {
    async createToken(callId, userId) {
        const url = process.env.LIVEKIT_URL;
        const key = process.env.LIVEKIT_API_KEY;
        const secret = process.env.LIVEKIT_API_SECRET;
        if (!url || !key || !secret) {
            throw new InternalServerErrorException('LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET are missing in server/.env');
        }
        const room = `call-${callId}`;
        const at = new AccessToken(key, secret, { identity: userId, ttl: '2h' });
        at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });
        return { url, room, token: await at.toJwt() };
    }
};
LivekitService = __decorate([
    Injectable()
], LivekitService);
export { LivekitService };
//# sourceMappingURL=livekit.service.js.map