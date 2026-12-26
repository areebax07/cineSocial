import { Module } from '@nestjs/common';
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
import { NotificationsModule } from './notifications/notifications.module.js';

@Module({
  imports: [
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
export class AppModule {}