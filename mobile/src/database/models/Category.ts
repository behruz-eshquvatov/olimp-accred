import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class Category extends Model {
  static table = 'categories';

  @field('name') name!: string;
  @field('code') code!: string;
  @field('color') color!: string;
  @field('icon') icon!: string;
  @field('has_meal_access') hasMealAccess!: boolean;
  @field('allowed_zone_ids') allowedZoneIds!: string; 
}
