import React, { useEffect, useState, useContext, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  SafeAreaView,
  Modal
} from 'react-native';
import { 
  Shield, 
  MapPin, 
  Utensils, 
  Home, 
  History, 
  Settings, 
  User, 
  CheckCircle2, 
  Clock, 
  RefreshCw,
  LogOut,
  Camera,
  ChevronRight,
  AlertTriangle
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

export const ZoneSelectionScreen = () => {
  const navigation = useNavigation<any>();
  const { userToken, logout } = useContext(AuthContext);
  const { userInfo, deviceId, activeZone, setActiveZone, pendingLogsCount, lastSyncTimestamp } = useAppStore();

  const [zones, setZones] = useState<Zone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [scrollPos, setScrollPos] = useState(0);
  const [pendingZone, setPendingZone] = useState<Zone | null>(null);

  const sliderRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadZones();
    SyncService.updatePendingLogsCount();
  }, []);

  const loadZones = async () => {
    if (zones.length === 0) {
      setIsLoading(true);
    }
    try {
      const zonesCol = database.collections.get<Zone>('zones');
      let allZones = await zonesCol.query().fetch();
      
      // Filter out stale placeholder records from earlier app versions
      let validZones = allZones.filter(z => z.name && z.name !== 'Work Zone' && z.name !== 'Unknown');

      if (validZones.length === 0 && userToken) {
        await SyncService.downloadOfflinePackage(userToken);
        allZones = await zonesCol.query().fetch();
        validZones = allZones.filter(z => z.name && z.name !== 'Work Zone' && z.name !== 'Unknown');
      }
      // Role-based zone scope filtering
      const isMealStaffRole = userInfo?.role === 'MEAL_STAFF';
      let displayZones = validZones;
      if (isMealStaffRole) {
        const mealOnly = validZones.filter(z => 
          (z.zoneType || '').toLowerCase() === 'meal' || 
          (z.code || '').toUpperCase().includes('REST') || 
          (z.code || '').toUpperCase().includes('MEAL') || 
          (z.name || '').toLowerCase().includes('dining')
        );
        if (mealOnly.length > 0) displayZones = mealOnly;
      }
      setZones(displayZones);
    } catch (e) {
      console.error('Error loading zones:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectZoneClick = (zone: Zone) => {
    setPendingZone(zone);
  };

  const handleConfirmZoneSelection = async () => {
    if (!pendingZone) return;
    const targetZone = pendingZone;
    setPendingZone(null);

    setActiveZone(targetZone);
    if (userToken) {
      await SyncService.pingPresence(userToken, targetZone.id);
    }
    navigation.navigate('Scanner');
  };

  const handleForceSync = async () => {
    setIsSyncing(true);
    try {
      await SyncService.syncAll(userToken || undefined);
      await loadZones();
    } catch (e) {
      console.warn('Sync failed:', e);
    } finally {
      setIsSyncing(false);
    }
  };
  const formatLastSync = (timestamp: number | null) => {
    if (!timestamp) return 'Never synced';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + date.toLocaleDateString();
  };

  const handleScrollRight = () => {
    sliderRef.current?.scrollTo({ x: scrollPos + 220, animated: true });
  };

  const getZoneIcon = (type?: string, code?: string, color: string = "#FFFFFF") => {
    const safeCode = (code || '').toUpperCase();
    const safeType = (type || '').toLowerCase();
    if (safeType === 'meal' || safeCode.includes('REST') || safeCode.includes('MEAL')) {
      return <Utensils size={20} color={color} strokeWidth={1.8} />;
    }
    if (safeCode.includes('VIP') || safeCode.includes('GATE')) {
      return <Shield size={20} color={color} strokeWidth={1.8} />;
    }
    return <MapPin size={20} color={color} strokeWidth={1.8} />;
  };

  const getCategoryTags = (code?: string, type?: string) => {
    const safeCode = (code || '').toUpperCase();
    const safeType = (type || '').toLowerCase();
    if (safeCode.includes('VIP')) return ['VIP'];
    if (safeCode.includes('REST') || safeType === 'meal') return ['ATH', 'VIP', 'MED', 'STF'];
    if (safeCode.includes('MPC') || safeCode.includes('PRESS')) return ['VIP', 'MED'];
    return ['ATH', 'VIP', 'MED', 'STF', 'VOL'];
  };

  const getProtocolLabel = (code?: string, type?: string) => {
    const safeType = (type || '').toLowerCase();
    if (safeType === 'meal' || (code || '').includes('REST')) return 'Meal Control';
    return 'Entry Scan Only';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Compact Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <LinearGradient
              colors={[Colors.primary, '#1E4E6B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarCircle}
            >
              <User size={16} color="#FFFFFF" />
            </LinearGradient>
            <View>
              <Text style={styles.welcomeSubtitle}>{userInfo?.role || 'Operator'}</Text>
              <Text style={styles.welcomeTitle}>{userInfo?.fullName || userInfo?.username || 'Scanner Guard'}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleForceSync} disabled={isSyncing} style={styles.syncBtn}>
            {isSyncing ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : pendingLogsCount === 0 ? (
              <CheckCircle2 size={20} color="#10B981" />
            ) : (
              <View style={styles.pendingBadge}>
                <RefreshCw size={12} color="#FFFFFF" />
                <Text style={styles.pendingText}>{pendingLogsCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHeaderBox}>
            <Text style={styles.sectionTitle}>Work Zones</Text>
            <Text style={styles.sectionHint}>*Select a zone to work in before starting scan*</Text>
          </View>

          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.primary} style={{ marginTop: 24 }} />
          ) : zones.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No zones found. Sync required.</Text>
            </View>
          ) : (
            <View style={styles.sliderContainerWrapper}>
              <ScrollView 
                ref={sliderRef}
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={styles.zonesSlider}
                onScroll={(e) => setScrollPos(e.nativeEvent.contentOffset.x)}
                scrollEventThrottle={16}
              >
                {(() => {
                  const pairs: Zone[][] = [];
                  for (let i = 0; i < zones.length; i += 2) {
                    pairs.push(zones.slice(i, i + 2));
                  }
                  return pairs.map((pair, pairIdx) => (
                    <View key={pairIdx} style={styles.sliderColumnPair}>
                      {pair.map((zone) => {
                        const isSelected = activeZone?.id === zone.id;
                        const categories = getCategoryTags(zone.code, zone.zoneType);

                        const cardContent = (
                          <View style={styles.cardInner}>
                            <View style={styles.cardTop}>
                              {/* 2-Column Header: Left Icon, Right Badge + Title */}
                              <View style={styles.cardHeaderRow}>
                                <LinearGradient
                                  colors={isSelected ? ['rgba(255, 255, 255, 0.22)', 'rgba(255, 255, 255, 0.10)'] : [Colors.primary, '#1E4E6B']}
                                  start={{ x: 0, y: 0 }}
                                  end={{ x: 1, y: 1 }}
                                  style={styles.iconWrapper}
                                >
                                  {getZoneIcon(zone.zoneType, zone.code, "#FFFFFF")}
                                </LinearGradient>

                                <View style={styles.cardHeaderRight}>
                                  <Text style={[styles.gridTitle, isSelected && { color: '#FFFFFF' }]} numberOfLines={1}>
                                    {zone.name || 'Work Zone'}
                                  </Text>
                                  <View style={[styles.codeBadge, isSelected ? styles.codeBadgeSelected : null]}>
                                    <Text style={[styles.codeBadgeText, isSelected ? styles.codeBadgeTextSelected : null]}>
                                      {zone.code || 'ZONE'}
                                    </Text>
                                  </View>
                                </View>
                              </View>
                            </View>

                            {/* Floor 2: Allowed Categories with distinct light tint */}
                            <View style={[styles.floorTwo, isSelected && styles.floorTwoSelected]}>
                              <View style={styles.categoriesRow}>
                                {categories.map((cat, idx) => (
                                  <View key={idx} style={[styles.catBadge, isSelected && styles.catBadgeSelected]}>
                                    <Text style={[styles.catBadgeText, isSelected && styles.catBadgeTextSelected]}>{cat}</Text>
                                  </View>
                                ))}
                              </View>
                            </View>
                          </View>
                        );

                        return (
                          <TouchableOpacity
                            key={zone.id}
                            activeOpacity={0.88}
                            onPress={() => handleSelectZoneClick(zone)}
                          >
                            {isSelected ? (
                              <LinearGradient
                                colors={[Colors.primary, '#1E4E6B']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={[styles.sliderCard, styles.sliderCardSelected]}
                              >
                                {cardContent}
                              </LinearGradient>
                            ) : (
                              <View style={[styles.sliderCard, styles.sliderCardUnselected]}>
                                {cardContent}
                              </View>
                            )}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ));
                })()}
              </ScrollView>

              {/* Edge Gradient Fade Mask */}
              <LinearGradient
                colors={['rgba(248, 250, 252, 0)', '#F8FAFC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                pointerEvents="none"
                style={styles.fadeOverlayRight}
              />

              {/* Floating Scroll Arrow Button */}
              <TouchableOpacity 
                style={styles.scrollArrowBtn} 
                activeOpacity={0.88}
                onPress={handleScrollRight}
              >
                <ChevronRight size={18} color={Colors.primary} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          )}

          {/* SYNC MANAGEMENT Section matching top slider header style */}
          <View style={[styles.sectionHeaderBox, { marginTop: 24 }]}>
            <Text style={styles.sectionTitle}>Sync Management</Text>
            <Text style={styles.sectionHint}>*Manual offline data sync*</Text>
          </View>

          <View style={styles.syncCard}>
            <View style={styles.syncStatusRow}>
              <View>
                <Text style={styles.syncStatusTitle}>Pending Offline Logs</Text>
                <Text style={styles.syncStatusSubtitle}>
                  Last synchronized: {formatLastSync(lastSyncTimestamp)}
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
                <AlertTriangle size={16} color="#D97706" />
                <Text style={styles.warningText}>
                  {pendingLogsCount} logs waiting to be uploaded to server.
                </Text>
              </View>
            )}

            <TouchableOpacity 
              style={styles.forceSyncBtn} 
              onPress={handleForceSync}
              disabled={isSyncing}
              activeOpacity={0.85}
            >
              {isSyncing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <RefreshCw size={16} color="#FFFFFF" />
                  <Text style={styles.forceSyncBtnText}>Force Sync Now</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Confirmation Modal for Zone Selection */}
      <Modal
        visible={!!pendingZone}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingZone(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <LinearGradient
              colors={[Colors.primary, '#1E4E6B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.modalIconWrapper}
            >
              <MapPin size={24} color="#FFFFFF" strokeWidth={2} />
            </LinearGradient>

            <Text style={styles.modalTitle}>Select Work Zone</Text>
            <Text style={styles.modalPrompt}>
              Are you sure you want to select <Text style={styles.modalHighlight}>{pendingZone?.name}</Text> ({pendingZone?.code}) as your active work location?
            </Text>

            <View style={styles.modalActionRow}>
              <TouchableOpacity 
                style={styles.modalCancelBtn}
                activeOpacity={0.8}
                onPress={() => setPendingZone(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.modalConfirmBtn}
                activeOpacity={0.85}
                onPress={handleConfirmZoneSelection}
              >
                <LinearGradient
                  colors={[Colors.primary, '#1E4E6B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.modalConfirmGradient}
                >
                  <Text style={styles.modalConfirmText}>Confirm & Scan</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeSubtitle: { fontSize: 10, fontWeight: '500', color: '#64748B' },
  welcomeTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  
  syncBtn: {
    padding: 6,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  pendingText: { color: '#FFFFFF', fontSize: 11, fontWeight: '600' },

  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 28, paddingBottom: 40 },
  
  sectionHeaderBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  sectionHint: { fontSize: 11, fontStyle: 'italic', color: '#64748B' },
  
  sliderContainerWrapper: {
    position: 'relative',
  },
  fadeOverlayRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 60,
    zIndex: 2,
  },
  scrollArrowBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },

  sliderColumnPair: {
    gap: 12,
  },
  zonesSlider: {
    paddingLeft: 4,
    paddingRight: 50,
    paddingVertical: 12,
    gap: 14,
  },
  sliderCard: {
    width: 240,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  sliderCardUnselected: {
    backgroundColor: '#FFFFFF',
  },
  sliderCardSelected: {
  },

  cardInner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardTop: {
    padding: 14,
    paddingBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  cardHeaderRight: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 4,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperSelected: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  codeBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  codeBadgeSelected: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  codeBadgeText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#475569',
  },
  codeBadgeTextSelected: {
    color: '#FFFFFF',
  },

  gridTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },

  floorTwo: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  floorTwoSelected: {
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
  },
  protocolRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  protocolLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: '#64748B',
  },
  protocolVal: {
    fontSize: 10,
    fontWeight: '600',
    color: '#334155',
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  catBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  catBadgeSelected: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  catBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  catBadgeTextSelected: {
    color: '#FFFFFF',
  },

  emptyContainer: { padding: 20, alignItems: 'center' },
  emptyText: { color: '#64748B', fontSize: 13 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  modalIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  modalPrompt: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  modalHighlight: {
    fontWeight: '700',
    color: '#0F172A',
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  modalConfirmBtn: {
    flex: 1.3,
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalConfirmGradient: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  syncSectionContainer: {
    marginTop: 24,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  syncSectionHeaderTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  syncCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  syncStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  syncStatusTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  syncStatusSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  countBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 32,
    alignItems: 'center',
  },
  countBadgeWarning: {
    backgroundColor: '#FEF3C7',
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  countTextWarning: {
    color: '#D97706',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warningText: {
    fontSize: 12,
    color: '#B45309',
    flex: 1,
  },
  forceSyncBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  forceSyncBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
