import React, { useContext, useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Switch, 
  Alert, 
  ActivityIndicator, 
  SafeAreaView 
} from 'react-native';
import { 
  ArrowLeft, 
  Smartphone, 
  Clock, 
  Wifi, 
  Volume2, 
  Vibrate, 
  RefreshCw, 
  LogOut, 
  AlertTriangle, 
  ShieldCheck 
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { SyncService } from '../services/SyncService';
import { AuthContext } from '../context/AuthContext';
import { Colors } from '../theme/colors';

export const DeviceSettingsScreen = () => {
  const navigation = useNavigation<any>();
  const { logout, userToken } = useContext(AuthContext);
  const { 
    deviceId, 
    soundEnabled, 
    hapticEnabled, 
    toggleSound, 
    toggleHaptic, 
    pendingLogsCount, 
    lastSyncTimestamp, 
    timeDriftOffset 
  } = useAppStore();

  const [isSyncing, setIsSyncing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleForceSync = async () => {
    setIsSyncing(true);
    try {
      await SyncService.syncAll(userToken || undefined);
      Alert.alert('Muvaffaqiyatli', 'Barcha ma\'lumotlar sinxronizatsiya qilindi!');
    } catch (e) {
      Alert.alert('Xatolik', 'Sinxronizatsiya amalga oshmadi. Tarmoqni tekshiring.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLogout = () => {
    if (pendingLogsCount > 0) {
      Alert.alert(
        '⚠️ DIQQAT! SINXRONIZATSIYA QILINMAGAN MA\'LUMOTLAR MAVJUD',
        `Tizimda ${pendingLogsCount} ta sinxronizatsiya qilinmagan skanerlash logi bor. Agar hozir tizimdan chiqsangiz, bu ma\'lumotlar o'chib ketadi! Skanerlash loglarini yo'qotmaslik uchun avval sinxronizatsiya qiling.`,
        [
          { text: 'Bekor qilish', style: 'cancel' },
          { 
            text: 'Baribir chiqish (O\'chirish)', 
            style: 'destructive', 
            onPress: () => logout() 
          }
        ]
      );
    } else {
      Alert.alert(
        'Tizimdan chiqish',
        'Haqiqatan ham operator sessiyasini yakunlamoqchimisiz?',
        [
          { text: 'Yo\'q', style: 'cancel' },
          { text: 'Ha, chiqish', style: 'destructive', onPress: () => logout() }
        ]
      );
    }
  };

  const formatLastSync = (ts: number | null) => {
    if (!ts) return 'Hozircha bo\'lmagan';
    return new Date(ts).toLocaleTimeString();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ArrowLeft size={22} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Device Settings</Text>
          <View style={{ width: 38 }} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Device Diagnostics Card */}
          <Text style={styles.sectionTitle}>DEVICE DIAGNOSTICS</Text>
          <View style={styles.card}>
            <View style={styles.diagRow}>
              <View style={styles.diagLeft}>
                <Smartphone size={20} color={Colors.primary} />
                <Text style={styles.diagLabel}>Device ID</Text>
              </View>
              <Text style={styles.diagValue}>{deviceId}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.diagRow}>
              <View style={styles.diagLeft}>
                <ShieldCheck size={20} color="#10B981" />
                <Text style={styles.diagLabel}>App Version</Text>
              </View>
              <Text style={styles.diagValue}>v1.0.0 (OlimpAccred)</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.diagRow}>
              <View style={styles.diagLeft}>
                <Clock size={20} color="#F59E0B" />
                <Text style={styles.diagLabel}>Device Time</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.diagValue}>{currentTime.toLocaleTimeString()}</Text>
                {timeDriftOffset !== 0 && (
                  <Text style={styles.driftText}>
                    Drift: {(timeDriftOffset / 1000).toFixed(1)}s
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.diagRow}>
              <View style={styles.diagLeft}>
                <Wifi size={20} color="#10B981" />
                <Text style={styles.diagLabel}>Network Status</Text>
              </View>
              <View style={styles.onlineBadge}>
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>
          </View>

          {/* Sync Management */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>SYNC MANAGEMENT</Text>
          <View style={styles.card}>
            <View style={styles.syncStatusRow}>
              <View>
                <Text style={styles.syncStatusTitle}>Pending Offline Logs</Text>
                <Text style={styles.syncStatusSubtitle}>
                  Oxirgi sinxronizatsiya: {formatLastSync(lastSyncTimestamp)}
                </Text>
              </View>
              <View style={[styles.countBadge, pendingLogsCount > 0 && styles.countBadgeWarning]}>
                <Text style={[styles.countText, pendingLogsCount > 0 && styles.countTextWarning]}>
                  {pendingLogsCount}
                </Text>
              </View>
            </View>

            {pendingLogsCount > 0 && (
              <View style={styles.warningBox}>
                <AlertTriangle size={18} color="#D97706" />
                <Text style={styles.warningText}>
                  {pendingLogsCount} ta log serverga yuklanishni kutmoqda.
                </Text>
              </View>
            )}

            <TouchableOpacity 
              style={styles.forceSyncBtn} 
              onPress={handleForceSync}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <RefreshCw size={18} color="#FFFFFF" />
                  <Text style={styles.forceSyncBtnText}>Force Sync Now</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Hardware Toggles */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>HARDWARE TOGGLES</Text>
          <View style={styles.card}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Volume2 size={20} color="#475569" />
                <View>
                  <Text style={styles.toggleTitle}>Enable Sound</Text>
                  <Text style={styles.toggleSubtitle}>Ovozli ogohlantirish signallari</Text>
                </View>
              </View>
              <Switch 
                value={soundEnabled} 
                onValueChange={toggleSound} 
                trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                thumbColor={soundEnabled ? Colors.primary : '#F1F5F9'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Vibrate size={20} color="#475569" />
                <View>
                  <Text style={styles.toggleTitle}>Enable Haptic Feedback</Text>
                  <Text style={styles.toggleSubtitle}>Skanerlanganda vibratsiya</Text>
                </View>
              </View>
              <Switch 
                value={hapticEnabled} 
                onValueChange={toggleHaptic}
                trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                thumbColor={hapticEnabled ? Colors.primary : '#F1F5F9'}
              />
            </View>
          </View>

          {/* Logout Area */}
          <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.85} onPress={handleLogout}>
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Logout (Sessiyani yakunlash)</Text>
          </TouchableOpacity>

        </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 2,
  },
  diagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  diagLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  diagLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  diagValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  driftText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#D97706',
    marginTop: 2,
  },
  onlineBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  onlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 8,
  },
  syncStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  syncStatusTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  syncStatusSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  countBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  countBadgeWarning: {
    backgroundColor: '#FEF3C7',
  },
  countText: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.primary,
  },
  countTextWarning: {
    color: '#D97706',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  warningText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B45309',
    flex: 1,
  },
  forceSyncBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
  },
  forceSyncBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  toggleSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FEF2F2',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 32,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#EF4444',
  },
});
