import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class Zone extends Model {
  static table = 'zones';

  @field('name') declare name: string;
  @field('code') declare code: string;
  @field('zone_type') declare zoneType: string;
}
