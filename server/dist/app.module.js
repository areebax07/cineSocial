var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { TitlesModule } from './titles/titles.module.js';
import { WatchlistModule } from './watchlist/watchlist.module.js';
import { RecommendationsModule } from './recommendations/recommendations.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { CommentsModule } from './comments/comments.module.js';
import { SocialModule } from './social/social.module.js';
import { CommunitiesModule } from './communities/communities.module.js';
import { ChatModule } from './chat/chat.module.js';
import { CallsModule } from './calls/calls.module.js';
import { ScreeningsModule } from './screenings/screenings.module.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            ObserveModule.forRoot({
                appKey: 'YOUR_APP_KEY',
                appSecret: 'YOUR_APP_SECRET',
                serviceId: 'server',
            }),
            PrismaModule,
            AuthModule,
            UsersModule,
            TitlesModule,
            WatchlistModule,
            RecommendationsModule,
            ReviewsModule,
            CommentsModule,
            SocialModule,
            CommunitiesModule,
            ChatModule,
            CallsModule,
            ScreeningsModule,
        ],
        controllers: [AppController],
        providers: [AppService],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map