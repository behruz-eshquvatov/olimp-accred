import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateMealScheduleDto } from './dto/create-meal-schedule.dto';

@Injectable()
export class MealScheduleService {
  constructor(private prisma: PrismaService) {}

  async create(createMealScheduleDto: CreateMealScheduleDto) {
    const { allowedCategoryIds, ...data } = createMealScheduleDto;
    return this.prisma.mealSchedule.create({
      data: {
        date: new Date(data.date),
        type: data.type,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        allowedCats: {
          connect: allowedCategoryIds.map((id) => ({ id })),
        },
      },
      include: {
        allowedCats: true,
      },
    });
  }

  async findAll() {
    return this.prisma.mealSchedule.findMany({
      include: {
        allowedCats: true,
      },
    });
  }
}
