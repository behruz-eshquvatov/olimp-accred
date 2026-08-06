import React, { useContext, useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Animated,
  Easing,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  Switch,
  Divider,
  Appbar,
  Surface,
  ActivityIndicator,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Smartphone,
  Clock,
  Wifi,
  Volume2,
  Vibrate,
  RefreshCw,
  LogOut,
  AlertTriangle,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { SyncService } from '../services/SyncService';
import { AuthContext } from '../context/AuthContext';
import { Colors } from '../theme/colors';

export const DeviceSettingsScreen = () => {
  const theme = useTheme();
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
    timeDriftOffset,
  } = useAppStore();

  const [isSyncing, setIsSyncing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const pulseDot = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseDot, {
          toValue: 1.4,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseDot, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();

    return () => {
      clearInterval(timer);
      loop.stop();
    };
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
            onPress: () => logout(),
          },
        ]
      );
    } else {
      Alert.alert(
        'Tizimdan chiqish',
        'Haqiqatan ham operator sessiyasini yakunlamoqchimisiz?',
        [
          { text: 'Yo\'q', style: 'cancel' },
          { text: 'Ha, chiqish', style: 'destructive', onPress: () => logout() },
        ]
      );
    }
  };

  const formatLastSync = (ts: number | null) => {
    if (!ts) return 'Hozircha bo\'lmagan';
    return new Date(ts).toLocaleTimeString();
  };

  const renderDiagRow = (
    icon: React.ReactNode,
    label: string,
    value: React.ReactNode,
    iconBg: string
  ) => (
    <View style={styles.diagRow}>
      <View style={styles.diagLeft}>
        <Surface style={[styles.iconBubble, { backgroundColor: iconBg }]} elevation={0}>
          {icon}
        </Surface>
        <Text variant="bodyMedium" style={{ fontWeight: '700' }}>
          {label}
        </Text>
      </View>
      {typeof value === 'string' ? (
        <Text variant="bodyMedium" style={{ fontWeight: '800' }}>
          {value}
        </Text>
      ) : (
        value
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header mode="center-aligned" elevated>
        <Appbar.Action
          icon={({ color }) => <ArrowLeft size={22} color={color} />}
          onPress={() => navigation.goBack()}
        />
        <Appbar.Content title="Device Settings" titleStyle={{ fontWeight: '800' }} />
      </Appbar.Header>

      <Animated.ScrollView
        style={[styles.scrollView, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="labelSmall" style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
          DEVICE DIAGNOSTICS
        </Text>
        <Card mode="elevated" style={styles.card}>
          <Card.Content>
            {renderDiagRow(
              <Smartphone size={18} color={theme.colors.primary} />,
              'Device ID',
              deviceId,
              Colors.primaryContainer
            )}
            <Divider style={styles.divider} />
            {renderDiagRow(
              <ShieldCheck size={18} color={Colors.status.granted.accent} />,
              'App Version',
              'v1.0.0 (OlimpAccred)',
              Colors.status.granted.container
            )}
            <Divider style={styles.divider} />
            {renderDiagRow(
              <Clock size={18} color={Colors.status.warning.accent} />,
              'Device Time',
              <View style={{ alignItems: 'flex-end' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Animated.View style={[styles.livePulseDot, { transform: [{ scale: pulseDot }] }]} />
                  <Text variant="bodyMedium" style={{ fontWeight: '800' }}>
                    {currentTime.toLocaleTimeString()}
                  </Text>
                </View>
                {timeDriftOffset !== 0 && (
                  <Text variant="labelSmall" style={{ color: Colors.status.warning.accent, marginTop: 2 }}>
                    Drift: {(timeDriftOffset / 1000).toFixed(1)}s
                  </Text>
                )}
              </View>,
              Colors.status.warning.container
            )}
            <Divider style={styles.divider} />
            {renderDiagRow(
              <Wifi size={18} color={Colors.status.granted.accent} />,
              'Network Status',
              <Surface style={styles.onlineBadge} elevation={0}>
                <Text variant="labelSmall" style={{ fontWeight: '800', color: Colors.status.granted.onContainer }}>
                  Online
                </Text>
              </Surface>,
              Colors.status.granted.container
            )}
          </Card.Content>
        </Card>

        <Text variant="labelSmall" style={[styles.sectionTitle, { marginTop: 24, color: theme.colors.onSurfaceVariant }]}>
          SYNC MANAGEMENT
        </Text>
        <Card mode="elevated" style={styles.card}>
          <Card.Content>
            <View style={styles.syncStatusRow}>
              <View>
                <Text variant="titleMedium" style={{ fontWeight: '800' }}>
                  Pending Offline Logs
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
                  Oxirgi sinxronizatsiya: {formatLastSync(lastSyncTimestamp)}
                </Text>
              </View>
              <Surface
                style={[
                  styles.countBadge,
                  pendingLogsCount > 0 && { backgroundColor: Colors.status.warning.container },
                ]}
                elevation={0}
              >
                <Text
                  variant="titleMedium"
                  style={{
                    fontWeight: '900',
                    color: pendingLogsCount > 0 ? Colors.status.warning.onContainer : theme.colors.primary,
                  }}
                >
                  {pendingLogsCount}
                </Text>
              </Surface>
            </View>

            {pendingLogsCount > 0 && (
              <Surface style={styles.warningBox} elevation={0}>
                <AlertTriangle size={18} color={Colors.status.warning.accent} />
                <Text variant="bodySmall" style={{ color: Colors.status.warning.onContainer, fontWeight: '700', flex: 1 }}>
                  {pendingLogsCount} ta log serverga yuklanishni kutmoqda.
                </Text>
              </Surface>
            )}

            <Button
              mode="contained"
              onPress={handleForceSync}
              disabled={isSyncing}
              loading={isSyncing}
              icon={() => !isSyncing ? <RefreshCw size={18} color={theme.colors.onPrimary} /> : undefined}
              style={styles.forceSyncBtn}
              contentStyle={{ paddingVertical: 6 }}
            >
              Force Sync Now
            </Button>
          </Card.Content>
        </Card>

        <Text variant="labelSmall" style={[styles.sectionTitle, { marginTop: 24, color: theme.colors.onSurfaceVariant }]}>
          HARDWARE TOGGLES
        </Text>
        <Card mode="elevated" style={styles.card}>
          <Card.Content>
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Surface style={styles.iconBubbleGray} elevation={0}>
                  <Volume2 size={18} color={theme.colors.onSurfaceVariant} />
                </Surface>
                <View>
                  <Text variant="bodyMedium" style={{ fontWeight: '700' }}>
                    Enable Sound
                  </Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    Ovozli ogohlantirish signallari
                  </Text>
                </View>
              </View>
              <Switch value={soundEnabled} onValueChange={toggleSound} />
            </View>

            <Divider style={styles.divider} />

            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Surface style={styles.iconBubbleGray} elevation={0}>
                  <Vibrate size={18} color={theme.colors.onSurfaceVariant} />
                </Surface>
                <View>
                  <Text variant="bodyMedium" style={{ fontWeight: '700' }}>
                    Enable Haptic Feedback
                  </Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    Skanerlanganda vibratsiya
                  </Text>
                </View>
              </View>
              <Switch value={hapticEnabled} onValueChange={toggleHaptic} />
            </View>
          </Card.Content>
        </Card>

        <Button
          mode="outlined"
          onPress={handleLogout}
          icon={() => <LogOut size={20} color={Colors.status.denied.onContainer} />}
          textColor={Colors.status.denied.onContainer}
          style={styles.logoutBtn}
          contentStyle={{ paddingVertical: 8 }}
        >
          Logout (Sessiyani yakunlash)
        </Button>
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    borderRadius: 20,
  },
  diagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  diagLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBubble: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBubbleGray: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.surfaceContainerHighest,
    justifyContent: 'center',
    alignItems: 'center',
  },
  livePulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.status.granted.accent,
  },
  onlineBadge: {
    backgroundColor: Colors.status.granted.container,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  divider: {
    marginVertical: 10,
  },
  syncStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  countBadge: {
    backgroundColor: Colors.primaryContainer,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.status.warning.container,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  forceSyncBtn: {
    borderRadius: 28,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  logoutBtn: {
    marginTop: 32,
    borderRadius: 28,
    borderColor: Colors.status.denied.accent,
    backgroundColor: Colors.status.denied.container,
  },
});
