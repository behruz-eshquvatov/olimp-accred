import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class MealLog extends Model {
  static table = 'meal_logs';

  @field('participant_id') participantId!: string;
  @field('meal_type') mealType!: string;
  @field('timestamp') timestamp!: number;
  @field('result') result!: boolean;
  @field('reason') reason!: string;
  @field('is_synced') isSynced!: boolean;
}
