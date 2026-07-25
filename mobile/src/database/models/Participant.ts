import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class Participant extends Model {
  static table = 'participants';

  @field('full_name') declare fullName: string;
  @field('photo_url') declare photoUrl: string;
  @field('pinfl') declare pinfl: string;
  @field('dob') declare dob: string;
  @field('document_number') declare documentNumber: string;
  @field('phone') declare phone: string;
  @field('category_id') declare categoryId: string;
  @field('sport_type') declare sportType: string;
  @field('region') declare region: string;
  @field('status') declare status: string;
  @field('qr_code') declare qrCode: string;
}
