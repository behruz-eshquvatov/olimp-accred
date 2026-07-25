import { Module } from '@nestjs/common';
import { BadgesService } from './badges.service';
import { BadgesController } from './badges.controller';
import { PrismaService } from '../prisma.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('QR_SIGNING_SECRET') || 'fallback-qr-secret-key',
        // No expiresIn: Token does not expire
      }),
    }),
  ],
  controllers: [BadgesController],
  providers: [BadgesService, PrismaService],
})
export class BadgesModule {}
