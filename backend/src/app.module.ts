import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ZonesModule } from './zones/zones.module';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { CategoriesModule } from './categories/categories.module';
import { ParticipantsModule } from './participants/participants.module';
import { ScanModule } from './scan/scan.module';
import { SyncModule } from './sync/sync.module';
import { BadgesModule } from './badges/badges.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ReportsModule } from './reports/reports.module';
import { SettingsModule } from './settings/settings.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), EventEmitterModule.forRoot(), AuthModule, ZonesModule, CategoriesModule, ParticipantsModule, ScanModule, SyncModule, BadgesModule, DashboardModule, ReportsModule, SettingsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
