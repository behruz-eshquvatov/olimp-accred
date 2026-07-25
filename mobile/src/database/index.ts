import { Database } from '@nozbe/watermelondb';
// Metro automatically resolves adapter.web.ts on web and adapter.native.ts on iOS/Android
import adapter from './adapter';

import Participant from './models/Participant';
import Category from './models/Category';
import Zone from './models/Zone';
import AccessLog from './models/AccessLog';
import MealLog from './models/MealLog';
import MealSchedule from './models/MealSchedule';

export const database = new Database({
  adapter,
  modelClasses: [
    Participant,
    Category,
    Zone,
    AccessLog,
    MealLog,
    MealSchedule,
  ],
});
