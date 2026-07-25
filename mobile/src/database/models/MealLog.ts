import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class MealLog extends Model {
  static table = 'meal_logs';

  @field('participant_id') declare participantId: string;
  @field('meal_type') declare mealType: string;
  @field('timestamp') declare timestamp: number;
  @field('result') declare result: boolean;
  @field('reason') declare reason: string;
  @field('is_synced') declare isSynced: boolean;
}
