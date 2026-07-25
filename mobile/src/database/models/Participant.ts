import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class Participant extends Model {
  static table = 'participants';

  @field('full_name') fullName!: string;
  @field('photo_url') photoUrl!: string;
  @field('pinfl') pinfl!: string;
  @field('dob') dob!: string;
  @field('document_number') documentNumber!: string;
  @field('phone') phone!: string;
  @field('category_id') categoryId!: string;
  @field('sport_type') sportType!: string;
  @field('region') region!: string;
  @field('status') status!: string;
  @field('qr_code') qrCode!: string;
}
