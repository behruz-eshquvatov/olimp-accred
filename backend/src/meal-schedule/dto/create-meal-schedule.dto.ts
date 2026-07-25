import { IsString, IsNotEmpty, IsDateString, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMealScheduleDto {
  @ApiProperty({ description: 'Date of the meal schedule (YYYY-MM-DD)', example: '2026-07-24' })
  @IsDateString()
  @IsNotEmpty()
  date!: string;

  @ApiProperty({ description: 'Type of meal', enum: ['BREAKFAST', 'LUNCH', 'DINNER'] })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @ApiProperty({ description: 'Start time of the meal (HH:mm:ss)', example: '12:00:00' })
  @IsDateString()
  @IsNotEmpty()
  startTime!: string;

  @ApiProperty({ description: 'End time of the meal (HH:mm:ss)', example: '15:00:00' })
  @IsDateString()
  @IsNotEmpty()
  endTime!: string;

  @ApiProperty({ description: 'Category IDs allowed to access this meal schedule', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  allowedCategoryIds!: string[];
}
