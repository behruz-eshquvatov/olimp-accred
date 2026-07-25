import { appSchema, tableSchema } from '@nozbe/watermelondb';

export default appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'participants',
      columns: [
        { name: 'full_name', type: 'string' },
        { name: 'photo_url', type: 'string', isOptional: true },
        { name: 'pinfl', type: 'string', isOptional: true },
        { name: 'dob', type: 'string', isOptional: true },
        { name: 'document_number', type: 'string', isOptional: true },
        { name: 'phone', type: 'string', isOptional: true },
        { name: 'category_id', type: 'string', isIndexed: true },
        { name: 'sport_type', type: 'string', isOptional: true },
        { name: 'region', type: 'string', isOptional: true },
        { name: 'status', type: 'string' }, // e.g., active, blocked
        { name: 'qr_code', type: 'string', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'categories',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'code', type: 'string' },
        { name: 'color', type: 'string', isOptional: true },
        { name: 'icon', type: 'string', isOptional: true },
        { name: 'has_meal_access', type: 'boolean' },
        { name: 'allowed_zone_ids', type: 'string' }, // JSON stringified array of zone IDs
      ],
    }),
    tableSchema({
      name: 'zones',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'code', type: 'string' },
        { name: 'zone_type', type: 'string' }, // e.g., access, meal
      ],
    }),
    tableSchema({
      name: 'access_logs',
      columns: [
        { name: 'participant_id', type: 'string', isIndexed: true },
        { name: 'zone_id', type: 'string', isIndexed: true },
        { name: 'timestamp', type: 'number' },
        { name: 'result', type: 'boolean' },
        { name: 'reason', type: 'string', isOptional: true },
        { name: 'device_id', type: 'string', isOptional: true },
        { name: 'is_synced', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'meal_logs',
      columns: [
        { name: 'participant_id', type: 'string', isIndexed: true },
        { name: 'meal_type', type: 'string' },
        { name: 'timestamp', type: 'number' },
        { name: 'result', type: 'boolean' },
        { name: 'reason', type: 'string', isOptional: true },
        { name: 'is_synced', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'meal_schedules',
      columns: [
        { name: 'date', type: 'string', isIndexed: true },
        { name: 'meal_type', type: 'string' },
        { name: 'start_time', type: 'number' },
        { name: 'end_time', type: 'number' },
      ],
    }),
  ],
});
