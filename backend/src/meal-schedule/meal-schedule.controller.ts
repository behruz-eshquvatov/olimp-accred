import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { MealScheduleService } from './meal-schedule.service';
import { CreateMealScheduleDto } from './dto/create-meal-schedule.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Meal Schedule')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('meal-schedule')
export class MealScheduleController {
  constructor(private readonly mealScheduleService: MealScheduleService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'OSHXONA_XODIMI')
  @ApiOperation({ summary: 'Create a new meal schedule' })
  create(@Body() createMealScheduleDto: CreateMealScheduleDto) {
    return this.mealScheduleService.create(createMealScheduleDto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'OSHXONA_XODIMI', 'OPERATOR')
  @ApiOperation({ summary: 'Get all meal schedules' })
  findAll() {
    return this.mealScheduleService.findAll();
  }
}
