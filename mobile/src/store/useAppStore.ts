import { create } from 'zustand';
import Zone from '../database/models/Zone';

interface AppState {
  deviceId: string;
  activeZone: Zone | null;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  pendingLogsCount: number;
  lastSyncTimestamp: number | null;
  timeDriftOffset: number; // in milliseconds (serverTime - Date.now())

  // Actions
  setDeviceId: (id: string) => void;
  setActiveZone: (zone: Zone | null) => void;
  toggleSound: () => void;
  toggleHaptic: () => void;
  setPendingLogsCount: (count: number) => void;
  setLastSyncTimestamp: (ts: number | null) => void;
  setTimeDriftOffset: (offset: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  deviceId: 'Gate_01',
  activeZone: null,
  soundEnabled: true,
  hapticEnabled: true,
  pendingLogsCount: 0,
  lastSyncTimestamp: null,
  timeDriftOffset: 0,

  setDeviceId: (id) => set({ deviceId: id }),
  setActiveZone: (zone) => set({ activeZone: zone }),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  toggleHaptic: () => set((state) => ({ hapticEnabled: !state.hapticEnabled })),
  setPendingLogsCount: (count) => set({ pendingLogsCount: count }),
  setLastSyncTimestamp: (ts) => set({ lastSyncTimestamp: ts }),
  setTimeDriftOffset: (offset) => set({ timeDriftOffset: offset }),
}));
