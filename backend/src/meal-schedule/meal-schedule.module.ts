import { Module } from '@nestjs/common';
import { MealScheduleService } from './meal-schedule.service';
import { MealScheduleController } from './meal-schedule.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [MealScheduleController],
  providers: [MealScheduleService, PrismaService],
})
export class MealScheduleModule {}
