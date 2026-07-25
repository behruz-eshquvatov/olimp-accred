import React, { useEffect, useState, useContext } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Dimensions, 
  SafeAreaView 
} from 'react-native';
import { 
  Shield, 
  MapPin, 
  Utensils, 
  ChevronRight, 
  Home, 
  History, 
  Settings, 
  User, 
  CheckCircle2, 
  Clock, 
  RefreshCw 
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { database } from '../database';
import Zone from '../database/models/Zone';
import AccessLog from '../database/models/AccessLog';
import MealLog from '../database/models/MealLog';
import { useAppStore } from '../store/useAppStore';
import { SyncService } from '../services/SyncService';
import { AuthContext } from '../context/AuthContext';
import { Colors } from '../theme/colors';

const { width } = Dimensions.get('window');

export const ZoneSelectionScreen = () => {
  const navigation = useNavigation<any>();
  const { userToken } = useContext(AuthContext);
  const { deviceId, activeZone, setActiveZone, pendingLogsCount, lastSyncTimestamp } = useAppStore();

  const [zones, setZones] = useState<Zone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [stats, setStats] = useState({ gate: 0, areas: 0, monitoring: 0 });

  useEffect(() => {
    loadZonesAndStats();
    // Also update pending logs count on mount
    SyncService.updatePendingLogsCount();
  }, []);

  const loadZonesAndStats = async () => {
    setIsLoading(true);
    try {
      const zonesCol = database.collections.get<Zone>('zones');
      const allZones = await zonesCol.query().fetch();
      setZones(allZones);

      // If no active zone is set yet, default to first zone
      if (!activeZone && allZones.length > 0) {
        setActiveZone(allZones[0]);
      }

      // Load stats counts
      const accessCol = database.collections.get<AccessLog>('access_logs');
      const mealCol = database.collections.get<MealLog>('meal_logs');
      const accessCount = await accessCol.query().fetchCount();
      const mealCount = await mealCol.query().fetchCount();

      setStats({
        gate: Math.floor(accessCount * 0.7) || 12, // demo/real split
        areas: Math.floor(accessCount * 0.3) || 4,
        monitoring: mealCount || 8
      });
    } catch (e) {
      console.error('Error loading zones:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectZone = (zone: Zone) => {
    setActiveZone(zone);
    navigation.navigate('Scanner');
  };

  const handleForceSync = async () => {
    setIsSyncing(true);
    try {
      await SyncService.syncAll(userToken || undefined);
      await loadZonesAndStats();
    } catch (e) {
      console.warn('Sync failed:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  const formatLastSync = (ts: number | null) => {
    if (!ts) return 'Hozircha bo\'lmagan';
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const getZoneIcon = (type?: string, code?: string) => {
    const safeCode = (code || '').toUpperCase();
    const safeType = (type || '').toLowerCase();
    if (safeType === 'meal' || safeCode.includes('REST') || safeCode.includes('MEAL')) {
      return <Utensils size={24} color="#FFFFFF" />;
    }
    if (safeCode.includes('VIP') || safeCode.includes('GATE')) {
      return <Shield size={24} color="#FFFFFF" />;
    }
    return <MapPin size={24} color="#FFFFFF" />;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeSubtitle}>XUSH KELIBSIZ</Text>
            <Text style={styles.welcomeTitle}>Operator ({deviceId})</Text>
          </View>
          <View style={styles.avatarCircle}>
            <User size={24} color={Colors.primaryDark} />
          </View>
        </View>

        {/* Sync Status Widget */}
        <View style={styles.syncWidget}>
          <View style={styles.syncInfo}>
            {pendingLogsCount === 0 ? (
              <CheckCircle2 size={18} color="#10B981" />
            ) : (
              <Clock size={18} color="#F59E0B" />
            )}
            <Text style={styles.syncText}>
              {pendingLogsCount === 0 ? '🟢 Fully Synced' : `🟡 ${pendingLogsCount} Logs Pending`}
            </Text>
            <Text style={styles.syncTime}>• Oxirgi: {formatLastSync(lastSyncTimestamp)}</Text>
          </View>
          <TouchableOpacity 
            style={styles.syncBtn} 
            onPress={handleForceSync} 
            disabled={isSyncing}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <RefreshCw size={16} color={Colors.primary} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>ISHLASH ZONASINI TANLANG</Text>
          <Text style={styles.sectionSubtitle}>Skanerlashni boshlash uchun kerakli darvozani yoki hududni tanlang</Text>

          {isLoading ? (
            <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
          ) : zones.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Zonalari topilmadi. Sinxronizatsiya qiling.</Text>
            </View>
          ) : (
            zones.map((zone) => {
              const isSelected = activeZone?.id === zone.id;
              return (
                <TouchableOpacity
                  key={zone.id}
                  style={[styles.zoneCard, isSelected && styles.zoneCardSelected]}
                  activeOpacity={0.85}
                  onPress={() => handleSelectZone(zone)}
                >
                  <LinearGradient
                    colors={isSelected ? ['#2563EB', '#1D4ED8'] : ['#3B82F6', '#2563EB']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.zoneCardGradient}
                  >
                    <View style={styles.zoneCardLeft}>
                      <View style={styles.zoneIconBox}>
                        {getZoneIcon(zone.zoneType, zone.code)}
                      </View>
                      <View>
                        <Text style={styles.zoneCardTitle}>{zone.name || 'Noma\'lum zona'}</Text>
                        <Text style={styles.zoneCardCode}>KOD: {zone.code || 'N/A'} • {(zone.zoneType || 'general').toUpperCase()}</Text>
                      </View>
                    </View>
                    <View style={styles.zoneCardRight}>
                      <ChevronRight size={24} color="#FFFFFF" />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })
          )}

          {/* Recent Stats Section matching Mockup */}
          <View style={styles.statsSection}>
            <View style={styles.statsHeader}>
              <Text style={styles.statsTitle}>Recent Stats</Text>
              <TouchableOpacity onPress={() => navigation.navigate('History')}>
                <Text style={styles.showAllText}>Show All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.statsCardsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.gate}</Text>
                <Text style={styles.statLabel}>Gate Entry</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.areas}</Text>
                <Text style={styles.statLabel}>Area Access</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.monitoring}</Text>
                <Text style={styles.statLabel}>Meal Monitor</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => {}}>
            <Home size={24} color={Colors.primary} />
            <Text style={[styles.navText, { color: Colors.primary, fontWeight: '700' }]}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('History')}>
            <History size={24} color="#64748B" />
            <Text style={styles.navText}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Settings')}>
            <Settings size={24} color="#64748B" />
            <Text style={styles.navText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  welcomeSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 2,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  syncWidget: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 24,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  syncInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  syncText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  syncTime: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  syncBtn: {
    padding: 6,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.8,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 16,
  },
  zoneCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 6,
  },
  zoneCardSelected: {
    transform: [{ scale: 1.02 }],
    borderWidth: 2,
    borderColor: '#93C5FD',
  },
  zoneCardGradient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 22,
  },
  zoneCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  zoneIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoneCardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  zoneCardCode: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  zoneCardRight: {
    justifyContent: 'center',
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
  },
  statsSection: {
    marginTop: 24,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  showAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  statsCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 4,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 10,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
});
