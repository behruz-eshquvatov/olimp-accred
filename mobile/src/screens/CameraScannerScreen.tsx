import React, { useEffect, useState, useRef } from 'react';
<<<<<<< HEAD
import {
  View,
  StyleSheet,
  Modal,
  Vibration,
  Animated,
  Easing,
=======
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  Modal, 
  Vibration, 
  SafeAreaView,
  Alert,
  Animated,
  ActivityIndicator,
  PanResponder,
  ScrollView
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
} from 'react-native';
import {
  Text,
  Button,
  Card,
  Chip,
  IconButton,
  Surface,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { 
  ArrowLeft, 
  QrCode, 
  User, 
  Check, 
  X, 
<<<<<<< HEAD
  AlertTriangle,
  Zap,
  ShieldCheck
=======
  ShieldAlert, 
  Utensils,
  Zap,
  ZapOff 
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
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
import { Colors, MD3Shapes, Shadows } from '../theme/colors';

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
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { activeZone, deviceId, soundEnabled, hapticEnabled, timeDriftOffset, userInfo } = useAppStore();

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

<<<<<<< HEAD
  // Animations
  const laserAnim = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.85)).current;
  const modalFade = useRef(new Animated.Value(0)).current;
  const toastSlide = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }

    // Continuous Laser Up-and-Down Loop
    const laserLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, {
          toValue: 240,
          duration: 1800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
        Animated.timing(laserAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
      ])
    );
    laserLoop.start();

    // Initial Toast Slide Up
    Animated.spring(toastSlide, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 6,
    }).start();

    return () => laserLoop.stop();
  }, [permission, requestPermission]);
=======
  const [sheetLevel, setSheetLevel] = useState<'collapsed' | 'expanded60'>('collapsed');
  const [recentLogsList, setRecentLogsList] = useState<any[]>([]);
  const sheetHeight = useRef(new Animated.Value(76)).current;

  const currentBaseHeight = useRef(76);
  const targetHeight60 = height * 0.6;

  const animateSheetTo = (level: 'collapsed' | 'expanded60' | 'full100') => {
    if (level === 'collapsed') {
      currentBaseHeight.current = 76;
      setSheetLevel('collapsed');
      Animated.spring(sheetHeight, {
        toValue: 76,
        useNativeDriver: false,
        friction: 8,
      }).start();
    } else if (level === 'expanded60') {
      currentBaseHeight.current = targetHeight60;
      setSheetLevel('expanded60');
      loadRecentLogsList();
      Animated.spring(sheetHeight, {
        toValue: targetHeight60,
        useNativeDriver: false,
        friction: 8,
      }).start();
    } else if (level === 'full100') {
      currentBaseHeight.current = height;
      Animated.timing(sheetHeight, {
        toValue: height,
        duration: 180,
        useNativeDriver: false,
      }).start(() => {
        setSheetLevel('collapsed');
        currentBaseHeight.current = 76;
        sheetHeight.setValue(76);
        navigation.navigate('History');
      });
    }
  };

  const loadRecentLogsList = async () => {
    try {
      const accessCol = database.collections.get<AccessLog>('access_logs');
      const pCol = database.collections.get<Participant>('participants');

      const logs = await accessCol.query(Q.sortBy('timestamp', Q.desc), Q.take(10)).fetch();
      const allP = await pCol.query().fetch();
      const pMap = new Map(allP.map(p => [p.id, p]));

      const items = logs.map(l => {
        const p = pMap.get(l.participantId);
        return {
          id: l.id,
          name: p ? p.fullName : 'Unknown Badge',
          result: l.result,
          reason: l.reason,
          timeStr: new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      });
      setRecentLogsList(items);
    } catch (e) {
      console.warn('Error loading recent logs list:', e);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 2,
      onPanResponderGrant: () => {
        loadRecentLogsList();
      },
      onPanResponderMove: (_, gestureState) => {
        const newHeight = Math.max(76, Math.min(height, currentBaseHeight.current - gestureState.dy));
        sheetHeight.setValue(newHeight);
        if (newHeight > 120 && sheetLevel !== 'expanded60') {
          setSheetLevel('expanded60');
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const finalHeight = currentBaseHeight.current - gestureState.dy;

        if (gestureState.vy < -0.8 || finalHeight > height * 0.82) {
          animateSheetTo('full100');
        } else if (finalHeight > height * 0.35 || gestureState.vy < -0.3) {
          animateSheetTo('expanded60');
        } else {
          animateSheetTo('collapsed');
        }
      },
    })
  ).current;

  useEffect(() => {
    if (!activeZone) {
      Alert.alert('Location Required', 'Please select your work location before scanning.');
      navigation.navigate('Home');
    }
  }, [activeZone]);

  useEffect(() => {
    // Request camera permission immediately on mount
    requestPermission();
  }, []);
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

  const triggerHaptic = (pattern: number | number[]) => {
    if (!hapticEnabled) return;
    try {
      Vibration.vibrate(pattern);
    } catch (e) {
      // Ignore vibration error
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

    // Animate Modal Pop In
    modalScale.setValue(0.8);
    modalFade.setValue(0);
    Animated.parallel([
      Animated.spring(modalScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 40,
        bounciness: 8,
      }),
      Animated.timing(modalFade, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();

    // Update bottom Quick Toast
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastToast({
      name: participantName || 'Noma\'lum',
      result: type === 'granted',
      isWarning: type === 'warning',
      zoneName: activeZone ? activeZone.name : 'Gate Entry',
      timeStr: nowStr,
    });

    // Auto dismiss after 2.2 seconds
    scanTimeoutRef.current = setTimeout(() => {
      dismissModal();
    }, 2200);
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
      showModalResult('denied', 'NO ZONE SELECTED', 'Please select a zone first', 'Unknown', 'ERROR', '#EF4444');
      return;
    }

    try {
      const participants = database.collections.get<Participant>('participants');
      const found = await participants.query(Q.where('qr_code', data.trim())).fetch();
      
      let result = false;
      let isWarning = false;
      let reason = '';
      let pName = 'Unknown Participant';
      let cName = 'GUEST';
      let cColor = '#2563EB';
      let photoUrl = '';
      let activeSchedule: MealSchedule | undefined;

      if (found.length === 0) {
        reason = 'Participant not found (Invalid QR Badge)';
      } else {
        const participant = found[0];
        pName = participant.fullName;
        photoUrl = participant.photoUrl || '';
        
        if (participant.status !== 'active') {
          reason = `Badge status: ${participant.status.toUpperCase()}`;
        } else {
          const categories = database.collections.get<Category>('categories');
          try {
            const category = await categories.find(participant.categoryId);
            cName = category.name;
            cColor = category.color || '#2563EB';
            
            const allowedZones = JSON.parse(category.allowedZoneIds || '[]');
            if (!allowedZones.includes(activeZone.id)) {
              reason = `No access to ${activeZone.name}`;
            } else {
              if (activeZone.zoneType === 'meal') {
                if (!category.hasMealAccess) {
                  reason = "No Meal Access";
                } else {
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
                    reason = "No active meal schedule right now";
                  } else {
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
                      reason = "ALREADY RECEIVED (Quota taken today)";
                    } else {
                      result = true;
                    }
                  }
                }
              } else {
                result = true;
              }
            }
          } catch (e) {
            reason = 'Category access undefined';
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
          log.reason = isWarning ? 'ALREADY RECEIVED' : reason;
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
            log.reason = isWarning ? 'ALREADY RECEIVED' : reason;
            log.isSynced = false;
          });
        }
      });

      SyncService.updatePendingLogsCount();

      if (result) {
        triggerHaptic(100);
        showModalResult(
          'granted',
          activeZone.zoneType === 'meal' ? 'MEAL RECEIVED' : 'ACCESS GRANTED',
          'Access successfully verified',
          pName,
          cName,
          cColor,
          photoUrl
        );
      } else if (isWarning) {
        triggerHaptic([0, 150, 100, 150]);
        showModalResult(
          'warning',
          activeZone.zoneType === 'meal' ? 'ALREADY RECEIVED ⚠️' : 'AREA ALREADY ENTERED',
          reason || "Area already entered or quota received",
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
          reason || 'No access permission',
          pName,
          cName,
          cColor,
          photoUrl
        );
      }

    } catch (error) {
      console.error(error);
      triggerHaptic([0, 100, 100, 100]);
      showModalResult('denied', 'ERROR', 'An error occurred while scanning QR code', 'Unknown', 'ERROR', '#EF4444');
    }
  };

  if (!permission) return (
    <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
      <ActivityIndicator size="large" color="#FFFFFF" />
    </View>
  );

  if (!permission.granted) {
    return (
<<<<<<< HEAD
      <View style={[styles.container, styles.noPermContainer]}>
        <Text variant="bodyLarge" style={{ fontWeight: '700', marginBottom: 16, color: theme.colors.onSurface }}>
          Kameradan foydalanish uchun ruxsat kerak
        </Text>
        <Button mode="contained" onPress={requestPermission}>
          Ruxsat berish
        </Button>
=======
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <SafeAreaView style={styles.headerOverlay}>
          <View style={styles.headerBar}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Home')}>
              <ArrowLeft size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerZoneTitle} numberOfLines={1}>
              Access Error
            </Text>
            <View style={{ width: 36 }} />
          </View>
        </SafeAreaView>

        <Text style={[styles.noPermText, { color: '#FFFFFF' }]}>Camera permission is required</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Live Camera View */}
      <CameraView
        style={styles.camera}
        facing="back"
        enableTorch={flashOn}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      />

      {/* Header Overlay */}
      <SafeAreaView style={styles.headerOverlay}>
<<<<<<< HEAD
        <Surface style={styles.headerBar} elevation={2}>
          <IconButton
            icon={() => <ArrowLeft size={20} color="#FFFFFF" />}
            mode="contained-tonal"
            containerColor="rgba(255, 255, 255, 0.15)"
            size={20}
            onPress={() => navigation.navigate('Home')}
          />
          <View style={{ alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Zap size={12} color="#10B981" />
              <Text variant="labelSmall" style={styles.liveTag}>
                LIVE HUD SCANNER
              </Text>
            </View>
            <Text variant="titleSmall" style={styles.headerZoneTitle} numberOfLines={1}>
              {activeZone ? activeZone.name : 'Gate Entry'}
            </Text>
          </View>
          <View style={styles.liveIndicatorDot} />
        </Surface>
=======
        <View style={styles.headerBar}>
          {/* Flashlight Icon on Left */}
          <TouchableOpacity 
            style={styles.headerIconBtn} 
            onPress={() => setFlashOn(!flashOn)}
            activeOpacity={0.8}
          >
            {flashOn ? (
              <Zap size={24} color="#FBBF24" fill="#FBBF24" />
            ) : (
              <ZapOff size={24} color="#FFFFFF" />
            )}
          </TouchableOpacity>

          {/* X Mark Icon on Right */}
          <TouchableOpacity 
            style={styles.headerIconBtn} 
            onPress={() => navigation.navigate('Home')}
            activeOpacity={0.8}
          >
            <X size={24} color="#FFFFFF" strokeWidth={2.4} />
          </TouchableOpacity>
        </View>
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
      </SafeAreaView>

      {/* Targeting Reticle with Animated Laser Line */}
      <View style={[styles.reticleContainer, { pointerEvents: 'none' }]}>
        <View style={styles.reticleBox}>
          {/* Laser Scanner Animation Line */}
          <Animated.View 
            style={[
              styles.laserLine, 
              { transform: [{ translateY: laserAnim }] }
            ]} 
          />

          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>
<<<<<<< HEAD
        
        <Surface style={styles.reticlePill} elevation={2}>
          <QrCode size={16} color="#10B981" style={{ marginRight: 6 }} />
          <Text variant="bodySmall" style={styles.reticleText}>
            Point camera at user badge
          </Text>
        </Surface>
      </View>

      {/* Quick Toast Pill at Bottom */}
      <SafeAreaView style={styles.footerOverlay}>
        <Animated.View style={[styles.quickToastWrapper, { transform: [{ translateY: toastSlide }] }]}>
          <Card mode="elevated" style={styles.quickToastCard}>
            <Card.Content style={styles.quickToastContent}>
              <View style={styles.quickToastLeft}>
                <View style={[
                  styles.toastDot,
                  { backgroundColor: lastToast?.result ? '#10B981' : lastToast?.isWarning ? '#F59E0B' : lastToast ? '#EF4444' : '#64748B' }
                ]} />
                <View style={{ flex: 1 }}>
                  <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, fontWeight: '700' }}>
                    Recent Scans
                  </Text>
                  <Text variant="bodyMedium" style={{ fontWeight: '800' }} numberOfLines={1}>
                    {lastToast ? `${lastToast.name} (${lastToast.result ? 'granted' : 'denied'})` : 'Hozircha skanov yo\'q'}
                  </Text>
                </View>
              </View>
              <Button
                mode="contained-tonal"
                compact
                onPress={() => navigation.navigate('History')}
              >
                History
              </Button>
            </Card.Content>
          </Card>
        </Animated.View>
      </SafeAreaView>
=======
        <View style={styles.reticlePill}>
          {(userInfo?.role === 'MEAL_STAFF' || (activeZone?.zoneType || '').toLowerCase() === 'meal' || (activeZone?.code || '').toUpperCase().includes('REST')) ? (
            <>
              <Utensils size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.reticleText}>Scan badge for meal validation</Text>
            </>
          ) : (
            <>
              <QrCode size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.reticleText}>Point camera at user badge</Text>
            </>
          )}
        </View>
      </View>

      {/* Backdrop Overlay when bottom sheet is expanded: tap anywhere above to close */}
      {sheetLevel === 'expanded60' && (
        <TouchableOpacity
          style={styles.sheetBackdropOverlay}
          activeOpacity={1}
          onPress={() => animateSheetTo('collapsed')}
        />
      )}

      {/* 2-Step Expandable Bottom Sheet (Collapsed 76px -> 60% Height -> 100% History Route) */}
      <Animated.View style={[styles.footerOverlay, { height: sheetHeight }]}>
        <View style={styles.quickToastCard} {...panResponder.panHandlers}>
          {/* Drag Handle indicator line */}
          <TouchableOpacity 
            style={styles.sheetHandleArea} 
            activeOpacity={0.8}
            onPress={() => animateSheetTo(sheetLevel === 'collapsed' ? 'expanded60' : 'full100')}
          >
            <View style={styles.sheetHandleBar} />
          </TouchableOpacity>

          {sheetLevel === 'collapsed' ? (
            /* Collapsed Single Bar */
            <View style={styles.quickToastHeaderRow}>
              <TouchableOpacity 
                style={styles.quickToastLeft}
                activeOpacity={0.85}
                onPress={() => animateSheetTo('expanded60')}
              >
                <View style={[
                  styles.toastDot, 
                  { backgroundColor: lastToast?.result ? '#10B981' : lastToast?.isWarning ? '#F59E0B' : lastToast ? '#EF4444' : '#64748B' }
                ]} />
                <Text style={styles.toastName} numberOfLines={1}>
                  {lastToast ? `${lastToast.name} (${lastToast.result ? 'granted' : 'denied'})` : 'No recent scans'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.toastHistoryBtn} 
                activeOpacity={0.8}
                onPress={() => animateSheetTo('expanded60')}
              >
                <HistoryIcon size={14} color={Colors.primary} style={{ marginRight: 4 }} />
                <Text style={styles.toastHistoryText}>History</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Expanded Header & Content */
            <View style={styles.expandedContentContainer}>
              <View style={styles.expandedHeaderLine}>
                <Text style={styles.expandedSectionTitle}>Recent Activity</Text>
                <TouchableOpacity 
                  onPress={() => animateSheetTo('full100')}
                  style={styles.fullHistoryLink}
                >
                  <Text style={styles.fullHistoryLinkText}>View All →</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.expandedLogScroll} showsVerticalScrollIndicator={false}>
                {recentLogsList.length === 0 ? (
                  <Text style={styles.emptyLogText}>No scans today</Text>
                ) : (
                  recentLogsList.map((item, idx) => (
                    <View key={item.id || idx} style={styles.recentLogCardItem}>
                      <View style={styles.recentLogLeft}>
                        <View style={[styles.logStatusBadge, { backgroundColor: item.result ? '#DEF7EC' : '#FDE8E8' }]}>
                          <Text style={[styles.logStatusText, { color: item.result ? '#03543F' : '#9B1C1C' }]}>
                            {item.result ? 'GRANTED' : 'DENIED'}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.logItemName}>{item.name}</Text>
                          {item.reason ? <Text style={styles.logItemReason}>{item.reason}</Text> : null}
                        </View>
                      </View>
                      <Text style={styles.logItemTime}>{item.timeStr}</Text>
                    </View>
                  ))
                )}
              </ScrollView>
            </View>
          )}
        </View>
      </Animated.View>
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

      {/* FULL-SCREEN RESULT MODAL */}
      <Modal 
        visible={scanModal.visible} 
        transparent={true} 
        animationType="none" 
        onRequestClose={dismissModal}
      >
        <Animated.View
          style={[
            styles.modalOverlay,
            { opacity: modalFade }
          ]}
        >
          <View style={{ flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
              <Card
                mode="elevated"
                style={[
                  styles.md3ModalCard,
                  {
                    backgroundColor: scanModal.type === 'granted'
                      ? Colors.status.granted.container
                      : scanModal.type === 'warning'
                      ? Colors.status.warning.container
                      : Colors.status.denied.container,
                  }
                ]}
                onPress={dismissModal}
              >
                <Surface
                  style={[
                    styles.md3ModalHeaderBanner,
                    {
                      backgroundColor: scanModal.type === 'granted'
                        ? Colors.status.granted.accent
                        : scanModal.type === 'warning'
                        ? Colors.status.warning.accent
                        : Colors.status.denied.accent
                    }
                  ]}
                  elevation={0}
                >
                  <Text variant="titleMedium" style={styles.bannerText}>{scanModal.title}</Text>
                </Surface>

                <Card.Content style={styles.modalContent}>
                  <Surface
                    style={[
                      styles.modalAvatarCircle,
                      {
                        borderColor: scanModal.type === 'granted'
                          ? Colors.status.granted.accent
                          : scanModal.type === 'warning'
                          ? Colors.status.warning.accent
                          : Colors.status.denied.accent
                      }
                    ]}
                    elevation={2}
                  >
                    <User size={64} color={
                      scanModal.type === 'granted'
                        ? Colors.status.granted.onContainer
                        : scanModal.type === 'warning'
                        ? Colors.status.warning.onContainer
                        : Colors.status.denied.onContainer
                    } />
                    <Surface
                      style={[
                        styles.avatarMiniBadge,
                        {
                          backgroundColor: scanModal.type === 'granted'
                            ? Colors.status.granted.accent
                            : scanModal.type === 'warning'
                            ? Colors.status.warning.accent
                            : Colors.status.denied.accent
                        }
                      ]}
                      elevation={0}
                    >
                      {scanModal.type === 'granted' ? (
                        <Check size={20} color="#FFFFFF" strokeWidth={3.5} />
                      ) : scanModal.type === 'warning' ? (
                        <AlertTriangle size={18} color="#FFFFFF" strokeWidth={3.5} />
                      ) : (
                        <X size={20} color="#FFFFFF" strokeWidth={3.5} />
                      )}
                    </Surface>
                  </Surface>

                  <Text variant="headlineSmall" style={[styles.modalName, { color: theme.colors.onSurface }]}>
                    {scanModal.participantName}
                  </Text>

                  <Chip
                    style={[styles.modalRolePill, { backgroundColor: scanModal.categoryColor || theme.colors.primary }]}
                    textStyle={styles.modalRoleText}
                  >
                    {scanModal.categoryName.toUpperCase()}
                  </Chip>

                  <Text
                    variant="titleMedium"
                    style={{
                      fontWeight: '900',
                      textAlign: 'center',
                      marginTop: 4,
                      color: scanModal.type === 'granted'
                        ? Colors.status.granted.onContainer
                        : scanModal.type === 'warning'
                        ? Colors.status.warning.onContainer
                        : Colors.status.denied.onContainer
                    }}
                  >
                    {scanModal.title}
                  </Text>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 6 }}>
                    {scanModal.reason}
                  </Text>

                  <Chip
                    icon={() => <ShieldCheck size={14} color={theme.colors.onSurfaceVariant} />}
                    style={styles.gateBadgePill}
                    textStyle={{ fontSize: 12, fontWeight: '700', color: theme.colors.onSurfaceVariant }}
                  >
                    {activeZone?.name || 'Gate Entry'} • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Chip>
                </Card.Content>

                <Card.Actions style={styles.modalFooter}>
                  <Button
                    mode="contained"
                    onPress={dismissModal}
                    style={[
                      styles.md3ModalPillBtn,
                      {
                        backgroundColor: scanModal.type === 'granted'
                          ? Colors.status.granted.accent
                          : scanModal.type === 'warning'
                          ? Colors.status.warning.accent
                          : Colors.status.denied.accent
                      }
                    ]}
                    labelStyle={styles.md3ModalPillBtnText}
                    contentStyle={{ height: 52 }}
                  >
                    DAVOM ETISH
                  </Button>
                </Card.Actions>
              </Card>
          </View>
<<<<<<< HEAD
        </Animated.View>
=======

          <View style={styles.modalContent}>
            {/* Scan Status Icon */}
            <View style={[
              styles.modalAvatarCircle, 
              { borderColor: scanModal.type === 'granted' ? '#10B981' : scanModal.type === 'warning' ? '#F59E0B' : '#EF4444' }
            ]}>
              {scanModal.type === 'granted' ? (
                <Check size={64} color="#10B981" strokeWidth={3} />
              ) : scanModal.type === 'warning' ? (
                <AlertTriangle size={60} color="#F59E0B" strokeWidth={3} />
              ) : (
                <X size={64} color="#EF4444" strokeWidth={3} />
              )}
            </View>

            {/* Participant Name */}
            <Text style={styles.modalName}>{scanModal.participantName}</Text>

            {/* Role Badge */}
            <View style={[styles.modalRolePill, { backgroundColor: scanModal.categoryColor || '#2563EB' }]}>
              <Text style={styles.modalRoleText}>{scanModal.categoryName}</Text>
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
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D16',
  },
  noPermContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.surfaceContainerLow,
  },
  camera: {
    ...StyleSheet.absoluteFill,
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
<<<<<<< HEAD
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  liveTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 1,
  },
  headerZoneTitle: {
    fontSize: 15,
    fontWeight: '800',
=======
    backgroundColor: 'transparent',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerIconBtn: {
    padding: 8,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    padding: 8,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerZoneTitle: {
    fontSize: 18,
    fontWeight: '900',
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  liveIndicatorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
  },
  reticleContainer: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reticleBox: {
    width: 250,
    height: 250,
    position: 'relative',
    overflow: 'hidden',
  },
  laserLine: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: 3,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 6,
    borderRadius: 2,
    zIndex: 5,
  },
  corner: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderColor: '#10B981',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 20,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 20,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 20,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 20,
  },
  reticlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 24,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  reticleText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  sheetBackdropOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    zIndex: 9,
  },
  footerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    zIndex: 10,
  },
  quickToastWrapper: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  quickToastCard: {
<<<<<<< HEAD
    borderRadius: 20,
  },
  quickToastContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
=======
    backgroundColor: '#FFFFFF',
    width: '100%',
    height: '100%',
    marginHorizontal: 0,
    marginBottom: 0,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
  },
  sheetHandleArea: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 6,
  },
  sheetHandleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
  },
  quickToastHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 4,
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  },
  quickToastLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  toastDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
<<<<<<< HEAD
  modalOverlay: {
=======
  toastTitle: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  toastName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  toastHistoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
  },
  toastHistoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },

  expandedContentContainer: {
    flex: 1,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  expandedHeaderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  expandedSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  fullHistoryLink: {
    paddingVertical: 2,
  },
  fullHistoryLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  expandedLogScroll: {
    flex: 1,
  },
  emptyLogText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 20,
  },
  recentLogCardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  recentLogLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logStatusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  logStatusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  logItemName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  logItemReason: {
    fontSize: 10,
    color: '#64748B',
  },
  logItemTime: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  modalContainer: {
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
    flex: 1,
    backgroundColor: 'rgba(29, 27, 32, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  md3ModalCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: MD3Shapes.cornerExtraLarge, // 28px MD3
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.md3Level3,
  },
  md3ModalHeaderBanner: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  bannerText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  modalContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  modalAvatarCircle: {
    width: 120,
    height: 120,
    borderRadius: MD3Shapes.cornerFull,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    position: 'relative',
    ...Shadows.md3Level2,
    marginBottom: 16,
  },
  avatarMiniBadge: {
    position: 'absolute',
    bottom: -4,
    right: 4,
    width: 36,
    height: 36,
    borderRadius: MD3Shapes.cornerFull,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.surface,
  },
  modalName: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.onSurface,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  modalRolePill: {
    marginTop: 8,
    marginBottom: 14,
  },
  modalRoleText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  gateBadgePill: {
    marginTop: 16,
    backgroundColor: Colors.surfaceContainerHigh,
  },
  modalFooter: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  md3ModalPillBtn: {
    flex: 1,
    borderRadius: MD3Shapes.cornerFull,
  },
  md3ModalPillBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.2,
  },
});


