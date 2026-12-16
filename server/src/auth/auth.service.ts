import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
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

  async login(dto: LoginDto) {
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

  async googleLogin(googleUser: {
    email: string;
    displayName: string;
    avatarUrl?: string | null;
  }) {
    if (!googleUser?.email) {
      throw new UnauthorizedException('Google account did not provide an email');
    }

    const normalizedEmail = googleUser.email.toLowerCase();
    let user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      const randomPasswordHash = await bcrypt.hash(
        `google_${Date.now()}_${Math.random()}`,
        10,
      );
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
    const isNewOnboarding =
      !user.favouriteGenres || user.favouriteGenres.length === 0;

    return { accessToken: token, isNewOnboarding };
  }

  private signToken(userId: string, email: string): string {
    return this.jwtService.sign({ sub: userId, email });
  }
}