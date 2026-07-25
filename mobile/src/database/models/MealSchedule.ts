import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class MealSchedule extends Model {
  static table = 'meal_schedules';

  @field('date') date!: string;
  @field('meal_type') mealType!: string;
  @field('start_time') startTime!: number;
  @field('end_time') endTime!: number;
}
