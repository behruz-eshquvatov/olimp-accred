import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Animated,
  Easing,
} from 'react-native';
import {
  Text,
  Card,
  Chip,
  IconButton,
  ActivityIndicator,
  Appbar,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Cloud,
  RefreshCw,
  Clock,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { database } from '../database';
import AccessLog from '../database/models/AccessLog';
import MealLog from '../database/models/MealLog';
import Participant from '../database/models/Participant';
import Category from '../database/models/Category';
import Zone from '../database/models/Zone';
import { Colors } from '../theme/colors';

interface HistoryItem {
  id: string;
  timestamp: number;
  result: boolean;
  reason: string;
  isSynced: boolean;
  participantName: string;
  categoryName: string;
  zoneName: string;
  type: 'access' | 'meal';
}

const AnimatedHistoryRow = ({
  item,
  index,
  formatTime,
}: {
  item: HistoryItem;
  index: number;
  formatTime: (ts: number) => string;
}) => {
  const theme = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(15)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: Math.min(index * 50, 400),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: Math.min(index * 50, 400),
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  }, []);

  const isWarning = !item.result && (item.reason || '').toLowerCase().includes('allaqachon');
  const statusBg = item.result
    ? Colors.status.granted.container
    : isWarning
    ? Colors.status.warning.container
    : Colors.status.denied.container;
  const statusColor = item.result
    ? Colors.status.granted.onContainer
    : isWarning
    ? Colors.status.warning.onContainer
    : Colors.status.denied.onContainer;
  const iconAccent = item.result
    ? Colors.status.granted.accent
    : isWarning
    ? Colors.status.warning.accent
    : Colors.status.denied.accent;
  const statusText = item.result ? 'Granted' : isWarning ? 'Warning' : 'Denied';

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <Card mode="elevated" style={styles.rowCard}>
        <Card.Content style={styles.rowContent}>
          <View style={styles.rowLeft}>
            <View style={[styles.avatarBox, { backgroundColor: statusBg }]}>
              {item.result ? (
                <CheckCircle2 size={20} color={iconAccent} />
              ) : isWarning ? (
                <AlertCircle size={20} color={iconAccent} />
              ) : (
                <XCircle size={20} color={iconAccent} />
              )}
            </View>
            <View style={styles.infoBox}>
              <Text variant="titleSmall" style={{ fontWeight: '800' }} numberOfLines={1}>
                {item.participantName}
              </Text>
              <View style={styles.roleRow}>
                <Chip compact style={{ backgroundColor: statusBg, height: 22 }} textStyle={{ color: statusColor, fontSize: 11, fontWeight: '800' }}>
                  {statusText}
                </Chip>
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  • {item.categoryName}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.rowRight}>
            <View style={styles.timeRow}>
              <Clock size={12} color={theme.colors.onSurfaceVariant} />
              <Text variant="labelSmall" style={{ fontWeight: '700' }}>
                {formatTime(item.timestamp)}
              </Text>
              <Cloud
                size={14}
                color={item.isSynced ? Colors.status.granted.accent : Colors.status.warning.accent}
              />
            </View>
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 3 }} numberOfLines={1}>
              {item.zoneName}
            </Text>
          </View>
        </Card.Content>
      </Card>
    </Animated.View>
  );
};

export const ScanHistoryScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const [logs, setLogs] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadHistory();
  }, []);

  const triggerRefreshAnimation = () => {
    spinAnim.setValue(0);
    Animated.timing(spinAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
      easing: Easing.linear,
    }).start();
    loadHistory();
  };

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const loadHistory = async () => {
    if (logs.length === 0) {
      setIsLoading(true);
    }
    try {
      const accessCol = database.collections.get<AccessLog>('access_logs');
      const mealCol = database.collections.get<MealLog>('meal_logs');
      const participantsCol = database.collections.get<Participant>('participants');
      const categoriesCol = database.collections.get<Category>('categories');
      const zonesCol = database.collections.get<Zone>('zones');

      const accessLogs = await accessCol.query().fetch();
      const mealLogs = await mealCol.query().fetch();

      const allParticipants = await participantsCol.query().fetch();
      const pMap = new Map(allParticipants.map(p => [p.id, p]));

      const allCategories = await categoriesCol.query().fetch();
      const cMap = new Map(allCategories.map(c => [c.id, c]));

      const allZones = await zonesCol.query().fetch();
      const zMap = new Map(allZones.map(z => [z.id, z]));

      const combined: HistoryItem[] = [];

      for (const log of accessLogs) {
        const p = pMap.get(log.participantId);
        const c = p ? cMap.get(p.categoryId) : undefined;
        const z = zMap.get(log.zoneId);

        combined.push({
          id: log.id,
          timestamp: log.timestamp,
          result: log.result,
          reason: log.reason,
          isSynced: log.isSynced,
          participantName: p ? p.fullName : 'Unknown Participant',
          categoryName: c ? c.name : 'GUEST',
          zoneName: z ? z.name : 'Gate Entry 01',
          type: 'access',
        });
      }

      for (const log of mealLogs) {
        const p = pMap.get(log.participantId);
        const c = p ? cMap.get(p.categoryId) : undefined;

        combined.push({
          id: log.id,
          timestamp: log.timestamp,
          result: log.result,
          reason: log.reason,
          isSynced: log.isSynced,
<<<<<<< HEAD
          participantName: p ? p.fullName : 'Noma\'lum ishtirokchi',
          categoryName: c ? c.name : 'MEHMON',
          zoneName: log.mealType === 'lunch' ? 'Tushlik (Lunch)' : 'Oshxona (Meal)',
          type: 'meal',
=======
          participantName: p ? p.fullName : 'Unknown Participant',
          categoryName: c ? c.name : 'GUEST',
          zoneName: log.mealType === 'lunch' ? 'Lunch' : 'Dining Hall (Meal)',
          type: 'meal'
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
        });
      }

      combined.sort((a, b) => b.timestamp - a.timestamp);
      setLogs(combined.slice(0, 40));
    } catch (e) {
      console.error('Error loading scan history:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  };

<<<<<<< HEAD
=======
  const renderItem = ({ item }: { item: HistoryItem }) => {
    const isWarning = !item.result && (item.reason || '').toLowerCase().includes('already received');
    const statusColor = item.result ? '#10B981' : isWarning ? '#F59E0B' : '#EF4444';
    const statusText = item.result ? 'Granted' : isWarning ? 'Warning' : 'Denied';

    return (
      <View style={styles.rowCard}>
        <View style={styles.rowLeft}>
          <View style={styles.infoBox}>
            <Text style={styles.participantName}>{item.participantName}</Text>
            <View style={styles.roleRow}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
              <Text style={styles.roleText}>• {item.categoryName}</Text>
            </View>
          </View>
        </View>

        <View style={styles.rowRight}>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(item.timestamp)}</Text>
            <View style={styles.syncIconBox}>
              <Cloud size={14} color={item.isSynced ? '#10B981' : '#F59E0B'} />
            </View>
          </View>
          <Text style={styles.zoneText}>{item.zoneName}</Text>
        </View>
      </View>
    );
  };

>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header mode="center-aligned" elevated>
        <Appbar.Action
          icon={({ color }) => <ArrowLeft size={22} color={color} />}
          onPress={() => navigation.goBack()}
        />
        <Appbar.Content title="Skanerlash Tarixi & Loglar" titleStyle={{ fontWeight: '800' }} />
        <Appbar.Action
          icon={() => (
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <RefreshCw size={18} color={theme.colors.primary} />
            </Animated.View>
          )}
          onPress={triggerRefreshAnimation}
        />
      </Appbar.Header>

      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" />
          </View>
        ) : logs.length === 0 ? (
          <View style={styles.emptyBox}>
<<<<<<< HEAD
            <ShieldAlert size={48} color={theme.colors.onSurfaceVariant} style={{ marginBottom: 12 }} />
            <Text variant="titleMedium" style={{ fontWeight: '800' }}>
              Hozircha tarix mavjud emas
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 6 }}>
              Skaner qilingan barcha ma'lumotlar avtomatik tarzda shu yerda saqlanadi
            </Text>
=======
            <Text style={styles.emptyTitle}>No scan history yet</Text>
            <Text style={styles.emptySubtitle}>All scanned records will appear here</Text>
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
          </View>
        ) : (
          <FlatList
            data={logs}
            keyExtractor={item => item.id}
            renderItem={({ item, index }) => (
              <AnimatedHistoryRow item={item} index={index} formatTime={formatTime} />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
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
<<<<<<< HEAD
=======
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  backBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  refreshBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
<<<<<<< HEAD
=======
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
  },
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  rowCard: {
    marginBottom: 10,
    borderRadius: 16,
  },
  rowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
<<<<<<< HEAD
=======
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 12,
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBox: {
    flex: 1,
  },
<<<<<<< HEAD
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
=======
  participantName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginLeft: 4,
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
<<<<<<< HEAD
    gap: 4,
=======
    gap: 6,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  syncIconBox: {
    padding: 2,
  },
  zoneText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94A3B8',
    marginTop: 2,
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  },
});
