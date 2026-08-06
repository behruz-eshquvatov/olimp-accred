import React, { useContext, useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator, Modal, Vibration, Animated, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { History, RefreshCw, MapPin, CheckCircle2, XCircle, AlertTriangle, Cloud, Clock, X, LogOut, QrCode, Inbox } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { SyncService } from '../services/SyncService';
import { database } from '../database';
import { Q } from '@nozbe/watermelondb';
import Participant from '../database/models/Participant';
import Category from '../database/models/Category';
import Zone from '../database/models/Zone';
import AccessLog from '../database/models/AccessLog';
import MealLog from '../database/models/MealLog';
import MealSchedule from '../database/models/MealSchedule';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

interface ScanResultState {
  visible: boolean;
  type: 'granted' | 'denied' | 'warning';
  title: string;
  subtitle: string;
  participantName?: string;
  categoryName?: string;
  categoryColor?: string;
}

interface LogItem {
  id: string;
  timestamp: number;
  result: boolean;
  reason: string;
  isSynced: boolean;
  participantId: string;
}

export const ScannerScreen = () => {
  const { logout, userToken } = useContext(AuthContext);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [zones, setZones] = useState<Zone[]>([]);
  const [activeZone, setActiveZone] = useState<Zone | null>(null);

  // History Modal State
  const [historyVisible, setHistoryVisible] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<LogItem[]>([]);

  // Status Flash Overlay State
  const [scanResult, setScanResult] = useState<ScanResultState>({
    visible: false,
    type: 'granted',
    title: '',
    subtitle: '',
  });

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
    initDatabase();
  }, [permission, requestPermission]);

  const initDatabase = async () => {
    const zonesCollection = database.collections.get<Zone>('zones');
    let allZones = await zonesCollection.query().fetch();
    
    // Auto seed offline package if database is completely empty on boot
    if (allZones.length === 0 && userToken) {
      try {
        await SyncService.downloadOfflinePackage(userToken);
        allZones = await zonesCollection.query().fetch();
      } catch (e) {
        console.error('Auto seed error:', e);
      }
    }
    
    setZones(allZones);
    if (allZones.length > 0 && !activeZone) {
      setActiveZone(allZones[0]);
    }
  };

  const loadHistory = async () => {
    try {
      const logsCollection = database.collections.get<AccessLog>('access_logs');
      const recent = await logsCollection.query(
        Q.sortBy('timestamp', Q.desc),
        Q.take(20)
      ).fetch();
      
      setHistoryLogs(recent.map(l => ({
        id: l.id,
        timestamp: l.timestamp,
        result: l.result,
        reason: l.reason,
        isSynced: l.isSynced,
        participantId: l.participantId,
      })));
    } catch (e) {
      console.error('Failed to load history:', e);
    }
  };

  const openHistory = () => {
    loadHistory();
    setHistoryVisible(true);
  };

  const handleSync = async () => {
    if (!userToken) return;
    setIsSyncing(true);
    try {
      await SyncService.uploadLogs(userToken);
      await SyncService.downloadOfflinePackage(userToken);
      await initDatabase();
      await loadHistory();
    } catch (error) {
      console.error('Sync Error', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const cycleZone = () => {
    if (zones.length === 0) return;
    const currentIndex = zones.findIndex(z => z.id === activeZone?.id);
    const nextIndex = (currentIndex + 1) % zones.length;
    setActiveZone(zones[nextIndex]);
  };

  const showStatusFlash = (
    type: 'granted' | 'denied' | 'warning',
    title: string,
    subtitle: string,
    participantName?: string,
    categoryName?: string,
    categoryColor?: string
  ) => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
    }

    setScanResult({
      visible: true,
      type,
      title,
      subtitle,
      participantName,
      categoryName,
      categoryColor,
    });

    scanTimeoutRef.current = setTimeout(() => {
      setScanResult((prev) => ({ ...prev, visible: false }));
      setScanned(false);
      scanTimeoutRef.current = null;
    }, 1400);
  };

  const handleBarCodeScanned = async ({ data }: { type: string; data: string }) => {
    setScanned(true);

    if (!activeZone) {
      showStatusFlash('denied', 'ZONA TANLANMAGAN', 'Iltimos, avval zonani tanlang yoki sinxronlashtiring');
      return;
    }

    try {
      const participants = database.collections.get<Participant>('participants');
      const found = await participants.query(Q.where('qr_code', data.trim())).fetch();
      
      let result = false;
      let isWarning = false;
      let reason = '';
      let pName = '';
      let cName = '';
      let cColor = '#2563EB';
      let activeSchedule: MealSchedule | undefined;

      if (found.length === 0) {
        reason = 'Ishtirokchi topilmadi (Invalid QR)';
      } else {
        const participant = found[0];
        pName = participant.fullName;
        
        if (participant.status !== 'active') {
          reason = `Badge holati: ${participant.status.toUpperCase()}`;
        } else {
          const categories = database.collections.get<Category>('categories');
          try {
            const category = await categories.find(participant.categoryId);
            cName = category.name;
            cColor = category.color || '#2563EB';
            
            // Check general zone access first
            const allowedZones = JSON.parse(category.allowedZoneIds || '[]');
            if (!allowedZones.includes(activeZone.id)) {
              reason = `${activeZone.name} zonasiga ruxsat yo'q`;
            } else {
              // If it's a meal zone, apply meal checking rules
              if (activeZone.zoneType === 'meal') {
                if (!category.hasMealAccess) {
                  reason = "Ovqatlanish huquqi yo'q";
                } else {
                  const now = new Date();
                  const todayStr = now.toISOString().split('T')[0];
                  const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();
                  const nowTime = Date.now();

                  const schedulesCollection = database.collections.get<MealSchedule>('meal_schedules');
                  const todaysSchedules = await schedulesCollection.query(
                    Q.where('date', todayStr)
                  ).fetch();

                  activeSchedule = todaysSchedules.find(sch => {
                    if (sch.startTime > 1440) {
                      return nowTime >= sch.startTime && nowTime <= sch.endTime;
                    } else {
                      return minutesSinceMidnight >= sch.startTime && minutesSinceMidnight <= sch.endTime;
                    }
                  });

                  if (!activeSchedule) {
                    reason = "Hozirgi vaqtda faol ovqatlanish sloti yo'q";
                  } else {
                    // Check if already eaten today during this slot
                    const mealLogsCollection = database.collections.get<MealLog>('meal_logs');
                    const startOfDay = new Date();
                    startOfDay.setHours(0,0,0,0);
                    const endOfDay = new Date();
                    endOfDay.setHours(23,59,59,999);

                    const existingLogs = await mealLogsCollection.query(
                      Q.where('participant_id', participant.id),
                      Q.where('meal_type', activeSchedule.mealType),
                      Q.where('result', true),
                      Q.where('timestamp', Q.between(startOfDay.getTime(), endOfDay.getTime()))
                    ).fetch();

                    if (existingLogs.length > 0) {
                      isWarning = true;
                      reason = "Ushbu vaqtda ovqatlanib bo'lingan";
                    } else {
                      result = true;
                    }
                  }
                }
              } else {
                // Access zone access is granted
                result = true;
              }
            }
          } catch (e) {
            reason = 'Kategoriya ruxsati aniqlanmadi';
          }
        }
      }

      await database.write(async () => {
        const accessLogs = database.collections.get<AccessLog>('access_logs');
        await accessLogs.create((log) => {
          log.participantId = found.length > 0 ? found[0].id : 'unknown';
          log.zoneId = activeZone.id;
          log.timestamp = Date.now();
          log.result = result;
          log.reason = isWarning ? 'ALLAQACHON OLGAN' : reason;
          log.deviceId = 'mobile-device-1';
          log.isSynced = false;
        });

        if (activeZone.zoneType === 'meal' && found.length > 0 && activeSchedule) {
          const mealLogs = database.collections.get<MealLog>('meal_logs');
          await mealLogs.create((log) => {
            log.participantId = found[0].id;
            log.mealType = activeSchedule.mealType;
            log.timestamp = Date.now();
            log.result = result;
            log.reason = isWarning ? 'ALLAQACHON OLGAN' : reason;
            log.isSynced = false;
          });
        }
      });

      if (result) {
        Vibration.vibrate(100); // Short vibration for success
        showStatusFlash(
          'granted',
          'RUXSAT BERILDI ✅',
          'Kirish muvaffaqiyatli tasdiqlandi',
          pName,
          cName,
          cColor
        );
      } else if (isWarning) {
        Vibration.vibrate([0, 150, 100, 150]); // Warning vibration pattern
        showStatusFlash(
          'warning',
          'ALLAQACHON OLGAN ⚠️',
          reason || "Ushbu vaqtda ovqatlanib bo'lingan",
          pName,
          cName,
          cColor
        );
      } else {
        Vibration.vibrate([0, 100, 100, 100]); // Double vibration for error
        showStatusFlash(
          'denied',
          'KIRISH RAD ETILDI ❌',
          reason || 'Ruxsat berilmadi',
          pName,
          cName,
          cColor
        );
      }

    } catch (error) {
      console.error(error);
      showStatusFlash('denied', 'XATOLIK', 'QR kodni skanerlashda xatolik yuz berdi');
    }
  };

  const currentStatusConfig = Colors.status[scanResult.type] || Colors.status.granted;

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Kameradan foydalanish uchun ruxsat kerak</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={requestPermission}>
          <Text style={styles.buttonText}>Ruxsat berish</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.buttonText}>Tizimdan chiqish</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.navBar}>
        <View style={styles.brandWrapper}>
          <Text style={styles.brandTitle}>PRESIDENT OLIMP</Text>
          <Text style={styles.subTitle}>QR Scanner Control</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={openHistory} activeOpacity={0.7}>
            <History size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={handleSync} disabled={isSyncing} activeOpacity={0.7}>
            {isSyncing ? (
              <ActivityIndicator color={Colors.primary} size="small" />
            ) : (
              <RefreshCw size={20} color={Colors.primary} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.contentWrapper}>
        {/* Floating Zone Pill */}
        <TouchableOpacity style={styles.zonePill} onPress={cycleZone} activeOpacity={0.9}>
          <View style={styles.zoneIconWrapper}>
            <MapPin size={24} color={Colors.primary} />
          </View>
          <View style={styles.zoneTextWrapper}>
            <Text style={styles.zoneLabel}>JORIY ZONA (TAP TO SWITCH)</Text>
            <Text style={styles.zoneName} numberOfLines={1}>
              {activeZone ? `${activeZone.name}` : 'Yuklanmoqda...'}
            </Text>
          </View>
          <View style={styles.switchIconWrapper}>
            <RefreshCw size={16} color="#64748B" />
          </View>
        </TouchableOpacity>

        {/* Premium Camera View */}
        <View style={styles.cameraWrapper}>
          <CameraView
            style={styles.camera}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
          />
          <View style={[styles.overlay, { pointerEvents: 'none' }]}>
            <View style={styles.scannerFrame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <View style={[styles.scanInstructionPill, { flexDirection: 'row', alignItems: 'center' }]}>
              <QrCode size={18} color={Colors.primaryDark} style={{ marginRight: 8 }} />
              <Text style={styles.scanInstruction}>QR-kodni ramkaga to'g'rilang</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <TouchableOpacity style={[styles.logoutButton, { flexDirection: 'row' }]} onPress={logout} activeOpacity={0.8}>
          <LogOut size={18} color="#EF4444" style={{ marginRight: 8 }} />
          <Text style={[styles.logoutText, { color: '#EF4444' }]}>Tizimdan chiqish</Text>
        </TouchableOpacity>
      </View>

      {/* RECENT SCAN HISTORY MODAL */}
      <Modal visible={historyVisible} transparent={true} animationType="slide" onRequestClose={() => setHistoryVisible(false)}>
        <View style={styles.historyModalOverlay}>
          <View style={styles.historyModalContent}>
            <View style={styles.historyModalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <History size={22} color="#0F172A" />
                <Text style={styles.historyModalTitle}>Oxirgi сканов tarixi</Text>
              </View>
              <TouchableOpacity onPress={() => setHistoryVisible(false)} style={styles.closeBtn}>
                <X size={18} color="#64748B" />
              </TouchableOpacity>
            </View>
            {historyLogs.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Inbox size={48} color="#CBD5E1" style={{ marginBottom: 12 }} />
                <Text style={styles.emptyHistoryText}>Hozircha сканерлаш tarixi mavjud emas</Text>
              </View>
            ) : (
              <FlatList
                data={historyLogs}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={styles.historyRow}>
                    <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                      {item.result ? (
                        <CheckCircle2 size={24} color="#10B981" />
                      ) : (
                        <XCircle size={24} color="#EF4444" />
                      )}
                    </View>
                    <View style={styles.historyRowInfo}>
                      <Text style={styles.historyRowTitle}>{item.result ? 'RUXSAT BERILDI' : 'RAD ETILDI'}</Text>
                      <Text style={styles.historyRowReason}>{item.reason || `ID: ${item.participantId}`}</Text>
                    </View>
                    <View style={styles.historyRowMeta}>
                      <Text style={styles.historyTime}>{formatTime(item.timestamp)}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        {item.isSynced ? <Cloud size={12} color="#94A3B8" /> : <Clock size={12} color="#94A3B8" />}
                        <Text style={[styles.syncBadge, { marginTop: 0 }]}>{item.isSynced ? 'Synced' : 'Pending'}</Text>
                      </View>
                    </View>
                  </View>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* STATUS FLASH OVERLAY MODAL */}
      {scanResult.visible && (
        <Modal visible={true} transparent={true} animationType="fade" onRequestClose={() => { if (scanTimeoutRef.current) { clearTimeout(scanTimeoutRef.current); scanTimeoutRef.current = null; } setScanResult((prev) => ({ ...prev, visible: false })); setScanned(false); }}>
          <View style={styles.flashModalOverlay}>
            <TouchableOpacity activeOpacity={1} style={[styles.flashModalContainer, { backgroundColor: currentStatusConfig.bg }]} onPress={() => { if (scanTimeoutRef.current) { clearTimeout(scanTimeoutRef.current); scanTimeoutRef.current = null; } setScanResult((prev) => ({ ...prev, visible: false })); setScanned(false); }}>
              <View style={styles.flashContent}>
                <View style={styles.flashBadgeIcon}>
                  {scanResult.type === 'granted' ? (
                    <CheckCircle2 size={64} color="#FFFFFF" />
                  ) : scanResult.type === 'denied' ? (
                    <XCircle size={64} color="#FFFFFF" />
                  ) : (
                    <AlertTriangle size={64} color="#FFFFFF" />
                  )}
                </View>
                <Text style={styles.flashTitle}>{scanResult.title}</Text>
                <Text style={styles.flashSubtitle}>{scanResult.subtitle}</Text>
                {scanResult.participantName && (
                  <View style={styles.participantFlashCard}>
                    {scanResult.categoryName && (
                      <View style={[styles.categoryTag, { backgroundColor: scanResult.categoryColor || Colors.primary }]}>
                        <Text style={styles.categoryTagText}>{scanResult.categoryName.toUpperCase()}</Text>
                      </View>
                    )}
                    <Text style={styles.participantFlashName}>{scanResult.participantName}</Text>
                  </View>
                )}
                <Text style={styles.dismissHint}>Davom etish uchun bosing (Tap to continue)</Text>
              </View>
            </TouchableOpacity>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9', // Very soft cool slate for a premium light feel
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
    elevation: 8,
    zIndex: 10,
  },
  brandWrapper: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.primaryDark,
    letterSpacing: 0.5,
  },
  subTitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    backgroundColor: '#F8FAFC',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconBtnText: {
    fontSize: 18,
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  zonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    width: '100%',
    borderRadius: 24,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  zoneIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  zoneIcon: {
    fontSize: 20,
  },
  zoneTextWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  zoneLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
    marginBottom: 2,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  switchIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginLeft: 12,
  },
  switchIcon: {
    fontSize: 14,
  },
  cameraWrapper: {
    width: '100%',
    height: height * 0.52,
    borderRadius: 40,
    overflow: 'hidden',
    backgroundColor: '#000',
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 15,
    marginBottom: 'auto', // pushes footer down
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.15)', // Very soft dark tint to make brackets pop
  },
  scannerFrame: {
    width: 240,
    height: 240,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FFFFFF',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 24,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 24,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 24,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 24,
  },
  scanInstructionPill: {
    position: 'absolute',
    bottom: 30,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  scanInstruction: {
    color: Colors.primaryDark,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  logoutButton: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 18,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    marginTop: 20,
  },
  logoutText: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: '800',
  },
  /* MODAL STYLES */
  historyModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  historyModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    maxHeight: '80%',
    minHeight: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  historyModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  historyModalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#64748B',
  },
  emptyHistory: {
    padding: 40,
    alignItems: 'center',
  },
  emptyHistoryText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    gap: 14,
  },
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  historyRowInfo: {
    flex: 1,
  },
  historyRowTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  historyRowReason: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 3,
  },
  historyRowMeta: {
    alignItems: 'flex-end',
  },
  historyTime: {
    fontSize: 13,
    fontWeight: '800',
    color: '#334155',
  },
  syncBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    marginTop: 4,
  },
  /* FLASH MODAL STYLES */
  flashModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashModalContainer: {
    width: '90%',
    borderRadius: 40,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 35,
    elevation: 20,
  },
  flashContent: {
    alignItems: 'center',
  },
  flashBadgeIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  flashBadgeSymbol: {
    fontSize: 48,
  },
  flashTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  flashSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: '600',
  },
  participantFlashCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  categoryTag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryTagText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 1,
  },
  participantFlashName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
  },
  dismissHint: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '700',
  },
  message: {
    fontSize: 16,
    color: '#334155',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
