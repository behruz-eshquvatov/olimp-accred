import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class MealSchedule extends Model {
  static table = 'meal_schedules';

  @field('date') declare date: string;
  @field('meal_type') declare mealType: string;
  @field('start_time') declare startTime: number;
  @field('end_time') declare endTime: number;
}
