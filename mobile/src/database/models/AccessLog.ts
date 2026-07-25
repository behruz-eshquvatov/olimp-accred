import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class AccessLog extends Model {
  static table = 'access_logs';

  @field('participant_id') declare participantId: string;
  @field('zone_id') declare zoneId: string;
  @field('timestamp') declare timestamp: number;
  @field('result') declare result: boolean;
  @field('reason') declare reason: string;
  @field('device_id') declare deviceId: string;
  @field('is_synced') declare isSynced: boolean;
}
