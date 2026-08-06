import { Module } from '@nestjs/common';
import { DashboardGateway } from './dashboard.gateway';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [DashboardController],
  providers: [DashboardGateway, DashboardService, PrismaService],
  exports: [DashboardGateway, DashboardService],
})
export class DashboardModule {}
