import { database } from '../database';
import { Q } from '@nozbe/watermelondb';
import Participant from '../database/models/Participant';
import Category from '../database/models/Category';
import Zone from '../database/models/Zone';
import AccessLog from '../database/models/AccessLog';

const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

export const SyncService = {
  downloadOfflinePackage: async (token: string) => {
    let data: any = null;

    try {
      const response = await fetch(`${apiUrl}/sync/offline-package`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        data = await response.json();
      }
    } catch (error) {
      console.warn('Backend unavailable, using offline demo package fallback.');
    }

    // Fallback offline demo seed package if backend API is not available yet
    if (!data) {
      data = {
        zones: [
          { id: 'zone-vip-1', name: 'VIP Zona', code: 'VIP', zone_type: 'access' },
          { id: 'zone-main-1', name: 'Asosiy Arena', code: 'MAIN', zone_type: 'access' },
          { id: 'zone-rest-1', name: 'Restoran / Oshxona', code: 'REST', zone_type: 'meal' },
        ],
        categories: [
          { id: 'cat-vip', name: 'VIP Mehmon', color: '#8B5CF6', allowed_zone_ids: ['zone-vip-1', 'zone-main-1', 'zone-rest-1'], has_meal_access: true },
          { id: 'cat-athlete', name: 'Sportchi', color: '#10B981', allowed_zone_ids: ['zone-main-1', 'zone-rest-1'], has_meal_access: true },
          { id: 'cat-press', name: 'Jurnalist / Press', color: '#F59E0B', allowed_zone_ids: ['zone-main-1'], has_meal_access: false },
        ],
        participants: [
          { id: 'p-1', full_name: 'Ali Valiyev', category_id: 'cat-vip', status: 'active', qr_code: 'TEST-QR-123' },
          { id: 'p-2', full_name: 'Bekzod Toshmatov', category_id: 'cat-athlete', status: 'active', qr_code: 'SPORT-777' },
          { id: 'p-3', full_name: 'Jahongir Olimov', category_id: 'cat-press', status: 'blocked', qr_code: 'BLOCKED-999' },
        ],
      };
    }

    await database.write(async () => {
      const participantsCollection = database.collections.get<Participant>('participants');
      const categoriesCollection = database.collections.get<Category>('categories');
      const zonesCollection = database.collections.get<Zone>('zones');

      // 1. Sync Zones
      if (data.zones) {
        const existingZones = await zonesCollection.query().fetch();
        const existingZoneIds = new Set(existingZones.map(z => z.id));
        for (const z of data.zones) {
          if (existingZoneIds.has(z.id)) {
            const record = await zonesCollection.find(z.id);
            await record.update(r => {
              r.name = z.name;
              r.code = z.code;
              r.zoneType = z.zone_type || 'access';
            });
          } else {
            await zonesCollection.create(r => {
              r._raw.id = z.id;
              r.name = z.name;
              r.code = z.code;
              r.zoneType = z.zone_type || 'access';
            });
          }
        }
      }

      // 2. Sync Categories
      if (data.categories) {
        const existingCategories = await categoriesCollection.query().fetch();
        const existingCategoryIds = new Set(existingCategories.map(c => c.id));
        for (const c of data.categories) {
          if (existingCategoryIds.has(c.id)) {
            const record = await categoriesCollection.find(c.id);
            await record.update(r => {
              r.name = c.name;
              r.color = c.color;
              r.hasMealAccess = !!c.has_meal_access;
              r.allowedZoneIds = JSON.stringify(c.allowed_zone_ids || []);
            });
          } else {
            await categoriesCollection.create(r => {
              r._raw.id = c.id;
              r.name = c.name;
              r.color = c.color;
              r.hasMealAccess = !!c.has_meal_access;
              r.allowedZoneIds = JSON.stringify(c.allowed_zone_ids || []);
            });
          }
        }
      }

      // 3. Sync Participants
      if (data.participants) {
        const existingParticipants = await participantsCollection.query().fetch();
        const existingParticipantIds = new Set(existingParticipants.map(p => p.id));
        for (const p of data.participants) {
          if (existingParticipantIds.has(p.id)) {
            const record = await participantsCollection.find(p.id);
            await record.update(r => {
              r.fullName = p.full_name;
              r.categoryId = p.category_id;
              r.status = p.status;
              r.qrCode = p.qr_code;
            });
          } else {
            await participantsCollection.create(r => {
              r._raw.id = p.id;
              r.fullName = p.full_name;
              r.categoryId = p.category_id;
              r.status = p.status;
              r.qrCode = p.qr_code;
            });
          }
        }
      }
    });

    return true;
  },

  uploadLogs: async (token: string) => {
    try {
      const accessLogsCollection = database.collections.get<AccessLog>('access_logs');
      const unsyncedAccess = await accessLogsCollection.query(
        Q.where('is_synced', false)
      ).fetch();

      if (unsyncedAccess.length === 0) return true;

      const pendingAccess = unsyncedAccess.map(log => ({
        id: log.id,
        participant_id: log.participantId,
        zone_id: log.zoneId,
        timestamp: log.timestamp,
        result: log.result,
        reason: log.reason,
      }));

      const response = await fetch(`${apiUrl}/sync/upload-logs`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ access_logs: pendingAccess })
      });

      if (response.ok) {
        await database.write(async () => {
          for (const log of unsyncedAccess) {
            await log.update(r => { r.isSynced = true; });
          }
        });
      }
      return true;
    } catch (error) {
      console.warn('Failed to upload logs (offline mode). Logs saved locally for future sync.');
      return false;
    }
  }
};
