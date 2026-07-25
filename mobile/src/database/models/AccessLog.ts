import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class AccessLog extends Model {
  static table = 'access_logs';

  @field('participant_id') participantId!: string;
  @field('zone_id') zoneId!: string;
  @field('timestamp') timestamp!: number;
  @field('result') result!: boolean;
  @field('reason') reason!: string;
  @field('device_id') deviceId!: string;
  @field('is_synced') isSynced!: boolean;
}
