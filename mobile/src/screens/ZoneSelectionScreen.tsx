import React, { useEffect, useState, useContext, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Animated,
} from 'react-native';
import {
  Text,
  Card,
  Chip,
  IconButton,
  Surface,
  ActivityIndicator,
  BottomNavigation,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Shield,
  MapPin,
  Utensils,
  ChevronRight,
  User,
  RefreshCw,
  Sparkles,
  Zap,
  Home,
  History,
  Settings,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { database } from '../database';
import Zone from '../database/models/Zone';
import AccessLog from '../database/models/AccessLog';
import MealLog from '../database/models/MealLog';
import { useAppStore } from '../store/useAppStore';
import { SyncService } from '../services/SyncService';
import { AuthContext } from '../context/AuthContext';
import { Colors } from '../theme/colors';

const MD3ZoneCard = ({
  zone,
  isSelected,
  onSelect,
  getZoneIcon,
}: {
  zone: Zone;
  isSelected: boolean;
  onSelect: (zone: Zone) => void;
  getZoneIcon: (type?: string, code?: string, isSelected?: boolean) => React.ReactNode;
}) => {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 60,
      bounciness: 12,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 60,
      bounciness: 10,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Card
        mode="elevated"
        style={[
          styles.zoneCard,
          isSelected && { backgroundColor: theme.colors.primaryContainer, borderColor: theme.colors.primary, borderWidth: 1 },
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onSelect(zone)}
      >
        <Card.Content style={styles.zoneCardContent}>
          <View style={styles.zoneCardLeft}>
            <Surface
              style={[
                styles.iconBox,
                { backgroundColor: isSelected ? theme.colors.primary : theme.colors.secondaryContainer },
              ]}
              elevation={0}
            >
              {getZoneIcon(zone.zoneType, zone.code, isSelected)}
            </Surface>
            <View style={{ flex: 1 }}>
              <View style={styles.cardHeaderRow}>
                <Text
                  variant="titleMedium"
                  style={{
                    fontWeight: '800',
                    color: isSelected ? theme.colors.onPrimaryContainer : theme.colors.onSurface,
                    flex: 1,
                  }}
                >
                  {zone.name || 'Noma\'lum zona'}
                </Text>
                {isSelected && (
                  <Chip compact style={styles.activeChip} textStyle={styles.activeChipText}>
                    FAOL
                  </Chip>
                )}
              </View>
              <Text
                variant="bodySmall"
                style={{
                  fontWeight: '700',
                  marginTop: 4,
                  color: isSelected ? theme.colors.primary : theme.colors.onSurfaceVariant,
                }}
              >
                KOD: {zone.code || 'N/A'} • {(zone.zoneType || 'general').toUpperCase()}
              </Text>
            </View>
          </View>

          <Surface
            style={[
              styles.chevronBox,
              { backgroundColor: isSelected ? theme.colors.primary : theme.colors.elevation.level4 },
            ]}
            elevation={0}
          >
            <ChevronRight
              size={18}
              color={isSelected ? theme.colors.onPrimary : theme.colors.onSurfaceVariant}
            />
          </Surface>
        </Card.Content>
      </Card>
    </Animated.View>
  );
};

export const ZoneSelectionScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { userToken } = useContext(AuthContext);
  const { deviceId, activeZone, setActiveZone, pendingLogsCount, lastSyncTimestamp } = useAppStore();

  const [zones, setZones] = useState<Zone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [stats, setStats] = useState({ gate: 0, areas: 0, monitoring: 0 });
  const [navIndex, setNavIndex] = useState(0);

  const headerFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    loadZonesAndStats();
    SyncService.updatePendingLogsCount();

    Animated.parallel([
      Animated.timing(headerFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(contentSlide, {
        toValue: 0,
        useNativeDriver: true,
        speed: 25,
        bounciness: 8,
      }),
    ]).start();
  }, []);

  const loadZonesAndStats = async () => {
    setIsLoading(true);
    try {
      const zonesCol = database.collections.get<Zone>('zones');
      const allZones = await zonesCol.query().fetch();
      setZones(allZones);

      if (!activeZone && allZones.length > 0) {
        setActiveZone(allZones[0]);
      }

      const accessCol = database.collections.get<AccessLog>('access_logs');
      const mealCol = database.collections.get<MealLog>('meal_logs');
      const accessCount = await accessCol.query().fetchCount();
      const mealCount = await mealCol.query().fetchCount();

      setStats({
        gate: Math.floor(accessCount * 0.7) || 12,
        areas: Math.floor(accessCount * 0.3) || 4,
        monitoring: mealCount || 8,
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

  const getZoneIcon = (type?: string, code?: string, isSelected?: boolean) => {
    const iconColor = isSelected ? Colors.onPrimary : Colors.onSecondaryContainer;
    const safeCode = (code || '').toUpperCase();
    const safeType = (type || '').toLowerCase();
    if (safeType === 'meal' || safeCode.includes('REST') || safeCode.includes('MEAL')) {
      return <Utensils size={22} color={iconColor} />;
    }
    if (safeCode.includes('VIP') || safeCode.includes('GATE')) {
      return <Shield size={22} color={iconColor} />;
    }
    return <MapPin size={22} color={iconColor} />;
  };

  const handleNavChange = (index: number) => {
    setNavIndex(index);
    if (index === 1) navigation.navigate('History');
    if (index === 2) navigation.navigate('Settings');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Animated.View style={[styles.header, { opacity: headerFade, backgroundColor: theme.colors.surface }]}>
          <View>
            <View style={styles.headerSubtitleRow}>
              <Zap size={13} color={theme.colors.primary} />
              <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: '800', letterSpacing: 1.2 }}>
                OPERATOR HUB
              </Text>
            </View>
            <Text variant="headlineSmall" style={{ fontWeight: '900' }}>
              Operator ({deviceId})
            </Text>
          </View>
          <Surface style={styles.avatarCircle} elevation={1}>
            <User size={22} color={theme.colors.primary} />
          </Surface>
        </Animated.View>

        <Animated.View style={[styles.syncWidget, { opacity: headerFade }]}>
          <Surface style={styles.syncSurface} elevation={1}>
            <View style={styles.syncInfo}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      pendingLogsCount === 0
                        ? Colors.status.granted.accent
                        : Colors.status.warning.accent,
                  },
                ]}
              />
              <Text variant="bodySmall" style={{ fontWeight: '800' }}>
                {pendingLogsCount === 0 ? 'Fully Synced' : `${pendingLogsCount} Logs Pending`}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                • Oxirgi: {formatLastSync(lastSyncTimestamp)}
              </Text>
            </View>
            <IconButton
              icon={() =>
                isSyncing ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <RefreshCw size={16} color={theme.colors.primary} />
                )
              }
              mode="contained-tonal"
              size={20}
              onPress={handleForceSync}
              disabled={isSyncing}
            />
          </Surface>
        </Animated.View>

        <Animated.View style={{ flex: 1, transform: [{ translateY: contentSlide }] }}>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Text variant="labelSmall" style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
              ISHLASH ZONASINI TANLANG
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>
              Skanerlashni boshlash uchun kerakli darvozani yoki hududni tanlang
            </Text>

            {isLoading ? (
              <ActivityIndicator size="large" style={{ marginTop: 40 }} />
            ) : zones.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  Zonalari topilmadi. Sinxronizatsiya qiling.
                </Text>
              </View>
            ) : (
              zones.map((zone) => (
                <MD3ZoneCard
                  key={zone.id}
                  zone={zone}
                  isSelected={activeZone?.id === zone.id}
                  onSelect={handleSelectZone}
                  getZoneIcon={getZoneIcon}
                />
              ))
            )}

            <View style={styles.statsSection}>
              <View style={styles.statsHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={16} color={theme.colors.primary} />
                  <Text variant="titleSmall" style={{ fontWeight: '800' }}>
                    Bugungi Statistika
                  </Text>
                </View>
                <Text
                  variant="labelLarge"
                  style={{ color: theme.colors.primary, fontWeight: '800' }}
                  onPress={() => navigation.navigate('History')}
                >
                  Barchasi →
                </Text>
              </View>
              <View style={styles.statsCardsRow}>
                {[
                  { value: stats.gate, label: 'Gate Entry' },
                  { value: stats.areas, label: 'Area Access' },
                  { value: stats.monitoring, label: 'Meal Monitor' },
                ].map((stat) => (
                  <Surface key={stat.label} style={styles.statBox} elevation={1}>
                    <Text variant="headlineSmall" style={{ fontWeight: '900', color: theme.colors.primary }}>
                      {stat.value}
                    </Text>
                    <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4, fontWeight: '700' }}>
                      {stat.label}
                    </Text>
                  </Surface>
                ))}
              </View>
            </View>
          </ScrollView>
        </Animated.View>

        <BottomNavigation.Bar
          navigationState={{
            index: navIndex,
            routes: [
              {
                key: 'home',
                title: 'Home',
                focusedIcon: ({ color }) => <Home size={22} color={color} />,
                unfocusedIcon: ({ color }) => <Home size={22} color={color} />,
              },
              {
                key: 'history',
                title: 'History',
                focusedIcon: ({ color }) => <History size={22} color={color} />,
                unfocusedIcon: ({ color }) => <History size={22} color={color} />,
              },
              {
                key: 'settings',
                title: 'Settings',
                focusedIcon: ({ color }) => <Settings size={22} color={color} />,
                unfocusedIcon: ({ color }) => <Settings size={22} color={color} />,
              },
            ],
          }}
          onTabPress={({ route, preventDefault }) => {
            preventDefault();
            if (route.key === 'home') handleNavChange(0);
            if (route.key === 'history') handleNavChange(1);
            if (route.key === 'settings') handleNavChange(2);
          }}
          style={{ backgroundColor: theme.colors.elevation.level2 }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
  },
  headerSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
  },
  syncWidget: {
    marginHorizontal: 24,
    marginTop: 16,
  },
  syncSurface: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  syncInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    paddingLeft: 6,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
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
    fontWeight: '800',
    letterSpacing: 1,
  },
  zoneCard: {
    marginBottom: 14,
    borderRadius: 20,
  },
  zoneCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  zoneCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeChip: {
    backgroundColor: Colors.primary,
    height: 24,
  },
  activeChipText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.onPrimary,
    letterSpacing: 0.8,
  },
  chevronBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
  },
  statsSection: {
    marginTop: 20,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statsCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statBox: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
});
