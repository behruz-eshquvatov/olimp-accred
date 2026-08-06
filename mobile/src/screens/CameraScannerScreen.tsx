import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  Modal, 
  Vibration, 
  SafeAreaView 
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  QrCode, 
  User, 
  History as HistoryIcon, 
  Check, 
  X, 
  ShieldAlert, 
  Utensils 
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { database } from '../database';
import { Q } from '@nozbe/watermelondb';
import Participant from '../database/models/Participant';
import Category from '../database/models/Category';
import AccessLog from '../database/models/AccessLog';
import MealLog from '../database/models/MealLog';
import MealSchedule from '../database/models/MealSchedule';
import { useAppStore } from '../store/useAppStore';
import { SyncService } from '../services/SyncService';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

interface ScanModalState {
  visible: boolean;
  type: 'granted' | 'denied' | 'warning';
  title: string;
  reason: string;
  participantName: string;
  categoryName: string;
  categoryColor: string;
  photoUrl?: string;
}

interface LastScanToast {
  name: string;
  result: boolean;
  isWarning: boolean;
  zoneName: string;
  timeStr: string;
}

export const CameraScannerScreen = () => {
  const navigation = useNavigation<any>();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { activeZone, deviceId, soundEnabled, hapticEnabled, timeDriftOffset } = useAppStore();

  const [scanModal, setScanModal] = useState<ScanModalState>({
    visible: false,
    type: 'granted',
    title: '',
    reason: '',
    participantName: '',
    categoryName: '',
    categoryColor: '#2563EB',
  });

  const [lastToast, setLastToast] = useState<LastScanToast | null>(null);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const triggerHaptic = (pattern: number | number[]) => {
    if (!hapticEnabled) return;
    try {
      Vibration.vibrate(pattern);
    } catch (e) {
      // Ignore vibration error on unsupported devices
    }
  };

  const showModalResult = (
    type: 'granted' | 'denied' | 'warning',
    title: string,
    reason: string,
    participantName: string,
    categoryName: string,
    categoryColor: string,
    photoUrl?: string
  ) => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
    }

    setScanModal({
      visible: true,
      type,
      title,
      reason,
      participantName,
      categoryName,
      categoryColor,
      photoUrl,
    });

    // Update bottom Quick Toast
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastToast({
      name: participantName || 'Noma\'lum',
      result: type === 'granted',
      isWarning: type === 'warning',
      zoneName: activeZone ? activeZone.name : 'Gate Entry',
      timeStr: nowStr,
    });

    // Auto dismiss after 2 seconds for hands-free speed scanning
    scanTimeoutRef.current = setTimeout(() => {
      dismissModal();
    }, 2000);
  };

  const dismissModal = () => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
    setScanModal((prev) => ({ ...prev, visible: false }));
    setScanned(false);
  };

  const handleBarCodeScanned = async ({ data }: { type: string; data: string }) => {
    setScanned(true);

    if (!activeZone) {
      triggerHaptic([0, 100, 100, 100]);
      showModalResult('denied', 'ZONA TANLANMAGAN', 'Iltimos, avval zonani tanlang', 'Noma\'lum', 'XATOLIK', '#EF4444');
      return;
    }

    try {
      const participants = database.collections.get<Participant>('participants');
      const found = await participants.query(Q.where('qr_code', data.trim())).fetch();
      
      let result = false;
      let isWarning = false;
      let reason = '';
      let pName = 'Noma\'lum ishtirokchi';
      let cName = 'MEHMON';
      let cColor = '#2563EB';
      let photoUrl = '';
      let activeSchedule: MealSchedule | undefined;

      if (found.length === 0) {
        reason = 'Ishtirokchi topilmadi (Invalid QR Badge)';
      } else {
        const participant = found[0];
        pName = participant.fullName;
        photoUrl = participant.photoUrl || '';
        
        if (participant.status !== 'active') {
          reason = `Badge holati: ${participant.status.toUpperCase()}`;
        } else {
          const categories = database.collections.get<Category>('categories');
          try {
            const category = await categories.find(participant.categoryId);
            cName = category.name;
            cColor = category.color || '#2563EB';
            
            // 1. Check general zone access
            const allowedZones = JSON.parse(category.allowedZoneIds || '[]');
            if (!allowedZones.includes(activeZone.id)) {
              reason = `${activeZone.name} zonasiga ruxsat yo'q`;
            } else {
              // 2. If it's a meal zone, apply meal checking rules with Time Drift Monitor!
              if (activeZone.zoneType === 'meal') {
                if (!category.hasMealAccess) {
                  reason = "Ovqatlanish huquqi yo'q (No Meal Access)";
                } else {
                  // Apply timeDriftOffset to Date.now() for precise server-synced clock check
                  const syncedNowTime = Date.now() + (timeDriftOffset || 0);
                  const now = new Date(syncedNowTime);
                  const todayStr = now.toISOString().split('T')[0];
                  const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();

                  const schedulesCollection = database.collections.get<MealSchedule>('meal_schedules');
                  const todaysSchedules = await schedulesCollection.query(
                    Q.where('date', todayStr)
                  ).fetch();

                  activeSchedule = todaysSchedules.find(sch => {
                    if (sch.startTime > 1440) {
                      return syncedNowTime >= sch.startTime && syncedNowTime <= sch.endTime;
                    } else {
                      return minutesSinceMidnight >= sch.startTime && minutesSinceMidnight <= sch.endTime;
                    }
                  });

                  if (!activeSchedule) {
                    reason = "Hozirgi vaqtda faol ovqatlanish sloti yo'q";
                  } else {
                    // Check if already eaten today during this slot
                    const mealLogsCollection = database.collections.get<MealLog>('meal_logs');
                    const startOfDay = new Date(syncedNowTime);
                    startOfDay.setHours(0,0,0,0);
                    const endOfDay = new Date(syncedNowTime);
                    endOfDay.setHours(23,59,59,999);

                    const existingLogs = await mealLogsCollection.query(
                      Q.where('participant_id', participant.id),
                      Q.where('meal_type', activeSchedule.mealType),
                      Q.where('result', true),
                      Q.where('timestamp', Q.between(startOfDay.getTime(), endOfDay.getTime()))
                    ).fetch();

                    if (existingLogs.length > 0) {
                      isWarning = true;
                      reason = "ALLAQACHON OLGAN (Already received quota today)";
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

      // Write scan result to local WatermelonDB
      await database.write(async () => {
        const accessLogs = database.collections.get<AccessLog>('access_logs');
        await accessLogs.create((log) => {
          log.participantId = found.length > 0 ? found[0].id : 'unknown';
          log.zoneId = activeZone.id;
          log.timestamp = Date.now();
          log.result = result;
          log.reason = isWarning ? 'ALLAQACHON OLGAN' : reason;
          log.deviceId = deviceId || 'Gate_01';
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

      // Update pending count in background
      SyncService.updatePendingLogsCount();

      // Trigger Haptics & Show UI Modal
      if (result) {
        triggerHaptic(100);
        showModalResult(
          'granted',
          activeZone.zoneType === 'meal' ? 'MEAL RECEIVED' : 'ACCESS GRANTED',
          'Kirish muvaffaqiyatli tasdiqlandi',
          pName,
          cName,
          cColor,
          photoUrl
        );
      } else if (isWarning) {
        triggerHaptic([0, 150, 100, 150]);
        showModalResult(
          'warning',
          activeZone.zoneType === 'meal' ? 'ALLAQACHON OLGAN ⚠️' : 'AREA ALREADY ENTERED',
          reason || "Ushbu hududga avval kirilgan yoki ovqat olingan",
          pName,
          cName,
          cColor,
          photoUrl
        );
      } else {
        triggerHaptic([0, 100, 100, 100]);
        showModalResult(
          'denied',
          activeZone.zoneType === 'meal' ? 'MEAL DENIED' : 'ACCESS DENIED',
          reason || 'Kirish ruxsati yo\'q',
          pName,
          cName,
          cColor,
          photoUrl
        );
      }

    } catch (error) {
      console.error(error);
      triggerHaptic([0, 100, 100, 100]);
      showModalResult('denied', 'XATOLIK', 'QR kodni skanerlashda xatolik yuz berdi', 'Noma\'lum', 'XATO', '#EF4444');
    }
  };

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={styles.noPermText}>Kameradan foydalanish uchun ruxsat kerak</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Ruxsat berish</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Live Camera View */}
      <CameraView
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      />

      {/* Header Overlay matching UI Mockup Screen 3 */}
      <SafeAreaView style={styles.headerOverlay}>
        <View style={styles.headerBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Home')}>
            <ArrowLeft size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerZoneTitle} numberOfLines={1}>
            {activeZone ? activeZone.name : 'Gate Entry'}
          </Text>
          <View style={{ width: 36 }} />
        </View>
      </SafeAreaView>

      {/* Targeting Reticle matching UI Mockup Screen 3 */}
      <View style={[styles.reticleContainer, { pointerEvents: 'none' }]}>
        <View style={styles.reticleBox}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>
        <View style={styles.reticlePill}>
          <QrCode size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.reticleText}>Point camera at user badge</Text>
        </View>
      </View>

      {/* Quick Toast Pill at Bottom matching UI Mockup Screen 3 */}
      <SafeAreaView style={styles.footerOverlay}>
        <View style={styles.quickToastCard}>
          <View style={styles.quickToastLeft}>
            <View style={[
              styles.toastDot, 
              { backgroundColor: lastToast?.result ? '#10B981' : lastToast?.isWarning ? '#F59E0B' : lastToast ? '#EF4444' : '#64748B' }
            ]} />
            <View>
              <Text style={styles.toastTitle}>Recent Scans</Text>
              <Text style={styles.toastName} numberOfLines={1}>
                {lastToast ? `${lastToast.name} (${lastToast.result ? 'granted' : 'denied'})` : 'Hozircha skanov yo\'q'}
              </Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.toastHistoryBtn} 
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.toastHistoryText}>History</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* FULL-SCREEN RESULT MODAL matching UI Mockup Screens 4, 5, 6, 7 */}
      <Modal 
        visible={scanModal.visible} 
        transparent={false} 
        animationType="slide" 
        onRequestClose={dismissModal}
      >
        <TouchableOpacity 
          activeOpacity={1} 
          style={[
            styles.modalContainer, 
            { backgroundColor: scanModal.type === 'granted' ? '#DCFCE7' : scanModal.type === 'warning' ? '#FEF3C7' : '#FEE2E2' }
          ]} 
          onPress={dismissModal}
        >
          {/* Top Banner Curve matching UI Mockup Screen 4 & 5 */}
          <View style={[
            styles.modalHeaderBanner, 
            { backgroundColor: scanModal.type === 'granted' ? '#10B981' : scanModal.type === 'warning' ? '#F59E0B' : '#EF4444' }
          ]}>
            <SafeAreaView>
              <Text style={styles.bannerText}>{scanModal.title}</Text>
            </SafeAreaView>
          </View>

          <View style={styles.modalContent}>
            {/* Participant Avatar Circle */}
            <View style={[
              styles.modalAvatarCircle, 
              { borderColor: scanModal.type === 'granted' ? '#10B981' : scanModal.type === 'warning' ? '#F59E0B' : '#EF4444' }
            ]}>
              <User size={72} color={scanModal.type === 'granted' ? '#065F46' : scanModal.type === 'warning' ? '#92400E' : '#991B1B'} />
              <View style={[
                styles.avatarMiniBadge, 
                { backgroundColor: scanModal.type === 'granted' ? '#10B981' : scanModal.type === 'warning' ? '#F59E0B' : '#EF4444' }
              ]}>
                {scanModal.type === 'granted' ? (
                  <Check size={20} color="#FFFFFF" strokeWidth={3} />
                ) : scanModal.type === 'warning' ? (
                  <AlertTriangle size={18} color="#FFFFFF" strokeWidth={3} />
                ) : (
                  <X size={20} color="#FFFFFF" strokeWidth={3} />
                )}
              </View>
            </View>

            {/* Participant Name */}
            <Text style={styles.modalName}>{scanModal.participantName}</Text>

            {/* Neon Role Badge */}
            <View style={[styles.modalRolePill, { backgroundColor: scanModal.categoryColor || '#2563EB' }]}>
              <Text style={styles.modalRoleText}>{scanModal.categoryName.toUpperCase()}</Text>
            </View>

            {/* Status & Reason Text */}
            <Text style={[
              styles.modalStatusTitle,
              { color: scanModal.type === 'granted' ? '#065F46' : scanModal.type === 'warning' ? '#92400E' : '#991B1B' }
            ]}>
              {scanModal.title}
            </Text>
            <Text style={styles.modalReasonText}>{scanModal.reason}</Text>

            <Text style={styles.modalGateInfo}>
              {activeZone?.name || 'Gate Entry'} • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>

          {/* Bottom Action Circle Button matching UI Mockup */}
          <SafeAreaView style={styles.modalFooter}>
            <View style={[
              styles.modalActionBtn, 
              { backgroundColor: scanModal.type === 'granted' ? '#10B981' : scanModal.type === 'warning' ? '#F59E0B' : '#EF4444' }
            ]}>
              {scanModal.type === 'granted' ? (
                <Check size={36} color="#FFFFFF" strokeWidth={3} />
              ) : scanModal.type === 'warning' ? (
                <AlertTriangle size={36} color="#FFFFFF" strokeWidth={3} />
              ) : (
                <X size={36} color="#FFFFFF" strokeWidth={3} />
              )}
            </View>
            <Text style={styles.dismissText}>Tap anywhere to continue</Text>
          </SafeAreaView>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  camera: {
    ...StyleSheet.absoluteFill,
  },
  noPermText: {
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '700',
    marginBottom: 16,
  },
  permBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  permBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  backBtn: {
    padding: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
  },
  headerZoneTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  reticleContainer: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reticleBox: {
    width: 260,
    height: 260,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#10B981',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 5,
    borderLeftWidth: 5,
    borderTopLeftRadius: 24,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 5,
    borderRightWidth: 5,
    borderTopRightRadius: 24,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 5,
    borderLeftWidth: 5,
    borderBottomLeftRadius: 24,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 5,
    borderRightWidth: 5,
    borderBottomRightRadius: 24,
  },
  reticlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 24,
  },
  reticleText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  footerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  quickToastCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  quickToastLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  toastDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  toastTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  toastName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  toastHistoryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
  },
  toastHistoryText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  modalHeaderBanner: {
    paddingTop: 20,
    paddingBottom: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  bannerText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  modalContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    marginTop: -20,
  },
  modalAvatarCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 6,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
    marginBottom: 20,
  },
  avatarMiniBadge: {
    position: 'absolute',
    bottom: -4,
    right: 4,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  modalName: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  modalRolePill: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  modalRoleText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  modalStatusTitle: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 10,
  },
  modalReasonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
  },
  modalGateInfo: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 16,
  },
  modalFooter: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  modalActionBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
    marginBottom: 12,
  },
  dismissText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
});
