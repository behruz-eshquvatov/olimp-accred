import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class Category extends Model {
  static table = 'categories';

  @field('name') declare name: string;
  @field('code') declare code: string;
  @field('color') declare color: string;
  @field('icon') declare icon: string;
  @field('has_meal_access') declare hasMealAccess: boolean;
  @field('allowed_zone_ids') declare allowedZoneIds: string; 
}
