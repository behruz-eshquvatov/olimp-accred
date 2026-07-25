import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  SafeAreaView 
} from 'react-native';
import { 
  ArrowLeft, 
  Cloud, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  User, 
  RefreshCw 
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

export const ScanHistoryScreen = () => {
  const navigation = useNavigation<any>();
  const [logs, setLogs] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const accessCol = database.collections.get<AccessLog>('access_logs');
      const mealCol = database.collections.get<MealLog>('meal_logs');
      const participantsCol = database.collections.get<Participant>('participants');
      const categoriesCol = database.collections.get<Category>('categories');
      const zonesCol = database.collections.get<Zone>('zones');

      const accessLogs = await accessCol.query().fetch();
      const mealLogs = await mealCol.query().fetch();

      // Fetch reference maps for quick lookup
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
          participantName: p ? p.fullName : 'Noma\'lum ishtirokchi',
          categoryName: c ? c.name : 'MEHMON',
          zoneName: z ? z.name : 'Gate Entry 01',
          type: 'access'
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
          participantName: p ? p.fullName : 'Noma\'lum ishtirokchi',
          categoryName: c ? c.name : 'MEHMON',
          zoneName: log.mealType === 'lunch' ? 'Tushlik (Lunch)' : 'Oshxona (Meal)',
          type: 'meal'
        });
      }

      // Sort descending by timestamp
      combined.sort((a, b) => b.timestamp - a.timestamp);

      // Keep last 30 items
      setLogs(combined.slice(0, 30));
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

  const renderItem = ({ item }: { item: HistoryItem }) => {
    const isWarning = !item.result && (item.reason || '').toLowerCase().includes('allaqachon');
    const statusColor = item.result ? '#10B981' : isWarning ? '#F59E0B' : '#EF4444';
    const statusText = item.result ? 'Granted' : isWarning ? 'Warning' : 'Denied';

    return (
      <View style={styles.rowCard}>
        <View style={styles.rowLeft}>
          <View style={[styles.avatarBox, { borderColor: statusColor }]}>
            <User size={20} color={statusColor} />
          </View>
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ArrowLeft size={22} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scan History/Logs</Text>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadHistory}>
            <RefreshCw size={18} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : logs.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Hozircha tarix mavjud emas</Text>
            <Text style={styles.emptySubtitle}>Skaner qilingan hamma ma'lumotlar shu yerda ko'rinadi</Text>
          </View>
        ) : (
          <FlatList
            data={logs}
            keyExtractor={item => item.id}
            renderItem={renderItem}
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
  refreshBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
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
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  rowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 2,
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
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBox: {
    flex: 1,
  },
  participantName: {
    fontSize: 15,
    fontWeight: '800',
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
    fontWeight: '700',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 4,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  syncIconBox: {
    padding: 2,
  },
  zoneText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 2,
  },
});
