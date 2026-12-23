import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { AccessToken } from 'livekit-server-sdk';

@Injectable()
export class LivekitService {
  async createToken(callId: string, userId: string) {
    const url = process.env.LIVEKIT_URL;
    const key = process.env.LIVEKIT_API_KEY;
    const secret = process.env.LIVEKIT_API_SECRET;
    if (!url || !key || !secret) {
      throw new InternalServerErrorException(
        'LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET are missing in server/.env',
      );
    }

    const room = `call-${callId}`;
    const at = new AccessToken(key, secret, { identity: userId, ttl: '2h' });
    at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });

    return { url, room, token: await at.toJwt() };
  }
}