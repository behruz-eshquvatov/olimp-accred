import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class Zone extends Model {
  static table = 'zones';

  @field('name') name!: string;
  @field('code') code!: string;
  @field('zone_type') zoneType!: string;
}
