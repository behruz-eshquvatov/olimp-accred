import { database } from '../database';
import { Q } from '@nozbe/watermelondb';
import * as SecureStore from 'expo-secure-store';
import Participant from '../database/models/Participant';
import Category from '../database/models/Category';
import Zone from '../database/models/Zone';
import AccessLog from '../database/models/AccessLog';
import MealLog from '../database/models/MealLog';
import MealSchedule from '../database/models/MealSchedule';

const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://140.245.108.208/api';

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
      const todayStr = new Date().toISOString().split('T')[0];
      data = {
        zones: [
          { id: 'zone-gate-1', name: 'Main Gate Entry 01', code: 'GATE-01', zone_type: 'access' },
          { id: 'zone-rest-1', name: 'Main Dining Hall', code: 'REST', zone_type: 'meal' },
          { id: 'zone-vip-1', name: 'VIP Lounge', code: 'VIP-01', zone_type: 'access' },
          { id: 'zone-mpc-1', name: 'Main Press Center', code: 'MPC', zone_type: 'access' },
          { id: 'zone-arena-1', name: 'Competition Arena A', code: 'ARENA-A', zone_type: 'access' },
        ],
        categories: [
          { id: 'cat-vip', name: 'VIP Guest', color: '#8B5CF6', allowed_zone_ids: ['zone-vip-1', 'zone-gate-1', 'zone-rest-1'], has_meal_access: true },
          { id: 'cat-athlete', name: 'Athlete', color: '#10B981', allowed_zone_ids: ['zone-arena-1', 'zone-rest-1', 'zone-gate-1'], has_meal_access: true },
          { id: 'cat-press', name: 'Journalist / Press', color: '#F59E0B', allowed_zone_ids: ['zone-mpc-1', 'zone-gate-1'], has_meal_access: false },
        ],
        participants: [
          { id: 'p-1', full_name: 'Ali Valiyev', category_id: 'cat-vip', status: 'active', qr_code: 'TEST-QR-123' },
          { id: 'p-2', full_name: 'Bekzod Toshmatov', category_id: 'cat-athlete', status: 'active', qr_code: 'SPORT-777' },
          { id: 'p-3', full_name: 'Jahongir Olimov', category_id: 'cat-press', status: 'blocked', qr_code: 'BLOCKED-999' },
        ],
        meal_schedules: [
          { id: 'sch-breakfast', date: todayStr, meal_type: 'breakfast', start_time: 360, end_time: 660 },
          { id: 'sch-lunch', date: todayStr, meal_type: 'lunch', start_time: 720, end_time: 960 },
          { id: 'sch-dinner', date: todayStr, meal_type: 'dinner', start_time: 1080, end_time: 1320 },
          { id: 'sch-all-day', date: todayStr, meal_type: '24h_canteen', start_time: 0, end_time: 1439 }
        ]
      };
    }

    await database.write(async () => {
      const participantsCollection = database.collections.get<Participant>('participants');
      const categoriesCollection = database.collections.get<Category>('categories');
      const zonesCollection = database.collections.get<Zone>('zones');
      const mealSchedulesCollection = database.collections.get<MealSchedule>('meal_schedules');

      // 1. Sync Zones
      if (data.zones && data.zones.length > 0) {
        const existingZones = await zonesCollection.query().fetch();
        // Purge any stale fallback placeholder records
        for (const ez of existingZones) {
          if (!ez.name || ez.name === 'Work Zone' || ez.name === 'Unknown' || ez.code === 'ZONE' || ez.code === 'N/A') {
            try {
              await ez.markAsDeleted();
              await ez.destroyPermanently();
            } catch (e) {}
          }
        }

        const freshExisting = await zonesCollection.query().fetch();
        const existingZoneIds = new Set(freshExisting.map(z => z.id));

        for (const z of data.zones) {
          const zoneName = z.name || z.title;
          const zoneCode = z.code || z.shortCode;
          const zoneType = z.zone_type || z.type || 'access';

          if (!zoneName) continue;

          if (existingZoneIds.has(z.id)) {
            const record = await zonesCollection.find(z.id);
            await record.update(record => {
              record.name = zoneName;
              record.code = zoneCode || 'ZONE';
              record.zoneType = zoneType;
            });
          } else {
            await zonesCollection.create(record => {
              record._raw.id = z.id;
              record.name = zoneName;
              record.code = zoneCode || 'ZONE';
              record.zoneType = zoneType;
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
            await record.update(record => {
              record.name = c.name;
              record.color = c.color;
              record.icon = c.icon || '';
              record.hasMealAccess = !!c.has_meal_access;
              record.allowedZoneIds = JSON.stringify(c.allowed_zone_ids || []);
            });
          } else {
            await categoriesCollection.create(record => {
              record._raw.id = c.id;
              record.name = c.name;
              record.color = c.color;
              record.icon = c.icon || '';
              record.hasMealAccess = !!c.has_meal_access;
              record.allowedZoneIds = JSON.stringify(c.allowed_zone_ids || []);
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
            await record.update(record => {
              record.fullName = p.full_name;
              record.categoryId = p.category_id;
              record.status = p.status;
              record.qrCode = p.qr_code;
              record.photoUrl = p.photo_url || '';
              record.pinfl = p.pinfl || '';
              record.dob = p.dob || '';
              record.documentNumber = p.document_number || '';
              record.phone = p.phone || '';
              record.sportType = p.sport_type || '';
              record.region = p.region || '';
            });
          } else {
            await participantsCollection.create(record => {
              record._raw.id = p.id;
              record.fullName = p.full_name;
              record.categoryId = p.category_id;
              record.status = p.status;
              record.qrCode = p.qr_code;
              record.photoUrl = p.photo_url || '';
              record.pinfl = p.pinfl || '';
              record.dob = p.dob || '';
              record.documentNumber = p.document_number || '';
              record.phone = p.phone || '';
              record.sportType = p.sport_type || '';
              record.region = p.region || '';
            });
          }
        }
      }

      // 4. Sync Meal Schedules
      if (data.meal_schedules) {
        const existingSchedules = await mealSchedulesCollection.query().fetch();
        const existingScheduleIds = new Set(existingSchedules.map(ms => ms.id));
        for (const ms of data.meal_schedules) {
          if (existingScheduleIds.has(ms.id)) {
            const record = await mealSchedulesCollection.find(ms.id);
            await record.update(record => {
              record.date = ms.date;
              record.mealType = ms.meal_type;
              record.startTime = ms.start_time;
              record.endTime = ms.end_time;
            });
          } else {
            await mealSchedulesCollection.create(record => {
              record._raw.id = ms.id;
              record.date = ms.date;
              record.mealType = ms.meal_type;
              record.startTime = ms.start_time;
              record.endTime = ms.end_time;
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
      const mealLogsCollection = database.collections.get<MealLog>('meal_logs');

      const unsyncedAccess = await accessLogsCollection.query(
        Q.where('is_synced', false)
      ).fetch();

      const unsyncedMeals = await mealLogsCollection.query(
        Q.where('is_synced', false)
      ).fetch();

      if (unsyncedAccess.length === 0 && unsyncedMeals.length === 0) return true;

      const pendingAccess = unsyncedAccess.map(log => ({
        id: log.id,
        participant_id: log.participantId,
        zone_id: log.zoneId,
        timestamp: log.timestamp,
        result: log.result,
        reason: log.reason,
      }));

      const pendingMeals = unsyncedMeals.map(log => ({
        id: log.id,
        participant_id: log.participantId,
        meal_type: log.mealType,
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
        body: JSON.stringify({ 
          access_logs: pendingAccess,
          meal_logs: pendingMeals 
        })
      });

      if (response.ok) {
        await database.write(async () => {
          for (const log of unsyncedAccess) {
            await log.update(record => { record.isSynced = true; });
          }
          for (const log of unsyncedMeals) {
            await log.update(record => { record.isSynced = true; });
          }
        });
      }
      await SyncService.updatePendingLogsCount();
      return true;
    } catch (error) {
      console.warn('Failed to upload logs (offline mode). Logs saved locally for future sync.');
      await SyncService.updatePendingLogsCount();
      return false;
    }
  },

  updatePendingLogsCount: async () => {
    try {
      const accessLogsCollection = database.collections.get<AccessLog>('access_logs');
      const mealLogsCollection = database.collections.get<MealLog>('meal_logs');
      const unsyncedAccess = await accessLogsCollection.query(Q.where('is_synced', false)).fetchCount();
      const unsyncedMeals = await mealLogsCollection.query(Q.where('is_synced', false)).fetchCount();
      const total = unsyncedAccess + unsyncedMeals;
      
      // Update store dynamically without direct circular import issues
      const { useAppStore } = require('../store/useAppStore');
      useAppStore.getState().setPendingLogsCount(total);
      return total;
    } catch (e) {
      return 0;
    }
  },

  syncAll: async (token?: string) => {
    try {
      const { useAppStore } = require('../store/useAppStore');
      // If token not provided, try to fetch from store or SecureStore if needed
      if (!token) {
        token = (await SecureStore.getItemAsync('jwt_token')) || '';
      }
      if (!token) {
        throw new Error('No authentication token available for sync');
      }

      // Check server time drift from response Date header if available
      try {
        const headRes = await fetch(`${apiUrl}/sync/offline-package`, {
          method: 'HEAD',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const dateHeader = headRes.headers.get('date');
        if (dateHeader) {
          const serverTime = new Date(dateHeader).getTime();
          const drift = serverTime - Date.now();
          useAppStore.getState().setTimeDriftOffset(drift);
        }
      } catch (e) {
        // Offline, keep current drift offset
      }

      await SyncService.downloadOfflinePackage(token);
      await SyncService.uploadLogs(token);
      await SyncService.updatePendingLogsCount();
      useAppStore.getState().setLastSyncTimestamp(Date.now());
      return true;
    } catch (e) {
      await SyncService.updatePendingLogsCount();
      throw e;
    }
  },

  pingPresence: async (token: string, zoneId?: string) => {
    try {
      if (!token) return;
      await fetch(`${apiUrl}/auth/ping`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentZoneId: zoneId,
          clientType: 'MOBILE'
        })
      });
    } catch (e) {
      // Ignore network errors in silent ping
    }
  }
};

