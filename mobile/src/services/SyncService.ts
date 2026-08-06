import { database } from '../database';
import { Q } from '@nozbe/watermelondb';
import * as SecureStore from 'expo-secure-store';
import Participant from '../database/models/Participant';
import Category from '../database/models/Category';
import Zone from '../database/models/Zone';
import AccessLog from '../database/models/AccessLog';
import MealLog from '../database/models/MealLog';
import MealSchedule from '../database/models/MealSchedule';

const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'https://badge-system-backend.onrender.com/api';

export const SyncService = {
  downloadOfflinePackage: async (token: string) => {
    let data: any = null;

    try {
      console.log('Starting sync. API URL:', apiUrl);
      console.log('Token length:', token ? token.length : 'MISSING');
      
      const response = await fetch(`${apiUrl}/sync/offline-package`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        data = await response.json();
        console.log('✅ Sync successful! Downloaded package:', Object.keys(data));
      } else {
        console.error('❌ Sync failed with status:', response.status);
        const errText = await response.text();
        console.error('❌ Error response body:', errText);
      }
    } catch (error) {
      console.error('❌ Backend unavailable, using offline demo package fallback. Exception:', error);
    }

    if (!data) {
      console.warn('No data received from backend. Keeping existing offline data.');
      return false;
    }

    await database.write(async () => {
      const participantsCollection = database.collections.get<Participant>('participants');
      const categoriesCollection = database.collections.get<Category>('categories');
      const zonesCollection = database.collections.get<Zone>('zones');
      const mealSchedulesCollection = database.collections.get<MealSchedule>('meal_schedules');

      // 1. Sync Zones
      if (data.zones) {
        const existingZones = await zonesCollection.query().fetch();
        const incomingZoneIds = new Set(data.zones.map((z: any) => z.id));

        // Delete local zones not present in the incoming payload (including stale mock data)
        for (const ez of existingZones) {
          if (!incomingZoneIds.has(ez.id)) {
            try {
              await ez.markAsDeleted();
              await ez.destroyPermanently();
            } catch (e) {}
          }
        }

        for (const z of data.zones) {
          const zoneName = z.name || z.title;
          const zoneCode = z.code || z.shortCode;
          const zoneType = z.zone_type || z.type || 'access';

          if (!zoneName) continue;

          try {
            const record = await zonesCollection.find(z.id);
            await record.update(record => {
              record.name = zoneName;
              record.code = zoneCode || 'ZONE';
              record.zoneType = zoneType;
            });
          } catch (error) {
            // Record not found, create it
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
        const incomingCategoryIds = new Set(data.categories.map((c: any) => c.id));
        
        for (const ec of existingCategories) {
          if (!incomingCategoryIds.has(ec.id)) {
            try {
              await ec.markAsDeleted();
              await ec.destroyPermanently();
            } catch (e) {}
          }
        }

        for (const c of data.categories) {
          try {
            const record = await categoriesCollection.find(c.id);
            await record.update(record => {
              record.name = c.name;
              record.code = c.code || c.name;
              record.color = c.color;
              record.icon = c.icon || '';
              record.hasMealAccess = !!c.has_meal_access;
              record.allowedZoneIds = JSON.stringify(c.allowed_zone_ids || []);
            });
          } catch (error) {
            await categoriesCollection.create(record => {
              record._raw.id = c.id;
              record.name = c.name;
              record.code = c.code || c.name;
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
        const incomingParticipantIds = new Set(data.participants.map((p: any) => p.id));

        for (const ep of existingParticipants) {
          if (!incomingParticipantIds.has(ep.id)) {
            try {
              await ep.markAsDeleted();
              await ep.destroyPermanently();
            } catch (e) {}
          }
        }

        for (const p of data.participants) {
          try {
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
          } catch (error) {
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
        const incomingScheduleIds = new Set(data.meal_schedules.map((ms: any) => ms.id));

        for (const em of existingSchedules) {
          if (!incomingScheduleIds.has(em.id)) {
            try {
              await em.markAsDeleted();
              await em.destroyPermanently();
            } catch (e) {}
          }
        }

        for (const ms of data.meal_schedules) {
          try {
            const record = await mealSchedulesCollection.find(ms.id);
            await record.update(record => {
              record.date = ms.date;
              record.mealType = ms.meal_type;
              record.startTime = ms.start_time;
              record.endTime = ms.end_time;
            });
          } catch (error) {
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

