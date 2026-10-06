import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HeaderProfileLogout from '../../components/common/HeaderProfileLogout';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as adminService from '../../services/adminService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import {
  mapWorkerIssueCard,
  mapWorkerToProfile,
  normalizeWorker,
  splitWorkerIssues,
} from '../../utils/adminPersonnelHelpers';
import { useResponsive } from '../../utils/responsive';

const STATUS_BADGE = {
  busy: { bg: '#ffedd5', text: '#c2410c' },
  assigned: { bg: '#dbeafe', text: '#1d4ed8' },
  available: { bg: '#dcfce7', text: '#15803d' },
};

const ISSUE_STATUS_STYLE = {
  assigned: { bg: '#fef3c7', text: '#b45309' },
  in_progress: { bg: '#ffedd5', text: '#c2410c' },
  pending: { bg: '#f1f5f9', text: '#475569' },
  resolved: { bg: '#dcfce7', text: '#15803d' },
};

export default function AdminPersonnelProfileScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { rs, horizontalPadding } = useResponsive();
  const workerId = route.params?.workerId;

  const [profile, setProfile] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    if (!workerId) return;
    setError('');
    try {
      const { worker, issues: workerIssues } = await adminService.getWorkerProfile(workerId);
      setProfile(worker ? mapWorkerToProfile(normalizeWorker(worker)) : null);
      setIssues(workerIssues);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Personel profili yüklenemedi.'));
      setProfile(null);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, [workerId]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadProfile();
    }, [loadProfile]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  }, [loadProfile]);

  const { active, completed } = useMemo(() => splitWorkerIssues(issues), [issues]);
  const activeCards = useMemo(() => active.map(mapWorkerIssueCard), [active]);
  const completedCards = useMemo(() => completed.slice(0, 5).map(mapWorkerIssueCard), [completed]);

  const statusBadge = profile
    ? STATUS_BADGE[profile.statusVariant] || STATUS_BADGE.available
    : STATUS_BADGE.available;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + rs(8),
            paddingHorizontal: horizontalPadding,
            paddingBottom: rs(12),
          },
        ]}
      >
        <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="close" size={rs(24)} color={colors.primary} />
        </Pressable>
        <Text style={[styles.headerTitle, { fontSize: rs(13) }]}>PERSONEL PROFİLİ</Text>
        <HeaderProfileLogout userName={user?.name || 'Admin'} />
      </View>

      {loading && !refreshing ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : !profile ? (
        <View style={styles.errorWrap}>
          <Text style={styles.errorText}>{error || 'Personel profili yüklenemedi.'}</Text>
          <Pressable style={styles.retryBtn} onPress={() => { setLoading(true); loadProfile(); }}>
            <Text style={styles.retryText}>Tekrar Dene</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: horizontalPadding,
            paddingBottom: insets.bottom + rs(24),
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
          }
        >
          <View style={[styles.heroCard, { padding: rs(16), borderRadius: rs(14), marginTop: rs(12) }]}>
            <View style={styles.heroRow}>
              <View style={[styles.avatar, { width: rs(64), height: rs(64), borderRadius: rs(32) }]}>
                <Text style={[styles.initials, { fontSize: rs(20) }]}>{profile.initials}</Text>
              </View>
              <View style={styles.heroInfo}>
                <Text style={[styles.code, { fontSize: rs(11) }]}>{profile.code}</Text>
                <Text style={[styles.name, { fontSize: rs(20) }]}>{profile.name}</Text>
                <Text style={[styles.email, { fontSize: rs(13) }]}>{profile.email}</Text>
              </View>
            </View>
            <View style={styles.dashedLine} />
          </View>

          <View style={styles.grid}>
            <View style={[styles.gridCard, { padding: rs(14), borderRadius: rs(12) }]}>
              <Text style={styles.gridLabel}>DURUM</Text>
              <View style={[styles.statusPill, { backgroundColor: statusBadge.bg }]}>
                <Text style={[styles.statusPillText, { color: statusBadge.text }]}>
                  {profile.statusLabel}
                </Text>
              </View>
            </View>
            <View style={[styles.gridCard, { padding: rs(14), borderRadius: rs(12) }]}>
              <Text style={styles.gridLabel}>ROL</Text>
              <Text style={styles.gridValue}>{profile.role}</Text>
            </View>
            <View style={[styles.gridCard, { padding: rs(14), borderRadius: rs(12) }]}>
              <Text style={styles.gridLabel}>ATANAN GÖREV</Text>
              <Text style={styles.gridNumber}>{profile.activeTasks}</Text>
            </View>
            <View style={[styles.gridCard, { padding: rs(14), borderRadius: rs(12) }]}>
              <Text style={styles.gridLabel}>DEVAM EDEN</Text>
              <Text style={styles.gridNumber}>{profile.inProgressTasks}</Text>
            </View>
          </View>

          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>KAYIT TARİHİ</Text>
            <Text style={styles.metaValue}>{profile.createdAt}</Text>
          </View>

          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { fontSize: rs(16) }]}>Aktif Görevler</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{activeCards.length}</Text>
            </View>
          </View>

          {activeCards.length === 0 ? (
            <Text style={styles.emptySection}>Aktif görev bulunmuyor.</Text>
          ) : (
            activeCards.map((task) => {
              const taskStyle = ISSUE_STATUS_STYLE[task.status] || ISSUE_STATUS_STYLE.pending;
              return (
                <View key={task.id} style={[styles.taskCard, { padding: rs(14), borderRadius: rs(12) }]}>
                  <View style={styles.taskTop}>
                    <Text style={styles.taskCode}>{task.code}</Text>
                    <View style={[styles.taskBadge, { backgroundColor: taskStyle.bg }]}>
                      <Text style={[styles.taskBadgeText, { color: taskStyle.text }]}>
                        {task.statusLabel}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.taskTitle, { fontSize: rs(15) }]}>{task.title}</Text>
                  <Text style={[styles.taskLocation, { fontSize: rs(12) }]}>{task.location}</Text>
                </View>
              );
            })
          )}

          <View style={[styles.sectionHead, { marginTop: rs(18) }]}>
            <Text style={[styles.sectionTitle, { fontSize: rs(16) }]}>Tamamlanan Görevler</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{completed.length}</Text>
            </View>
          </View>

          {completedCards.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyBoxText}>Tamamlanan görev yok.</Text>
            </View>
          ) : (
            completedCards.map((task) => (
              <View
                key={task.id}
                style={[styles.taskCard, styles.taskCardDone, { padding: rs(14), borderRadius: rs(12) }]}
              >
                <View style={styles.taskTop}>
                  <Text style={styles.taskCode}>{task.code}</Text>
                  <View style={[styles.taskBadge, { backgroundColor: '#dcfce7' }]}>
                    <Text style={[styles.taskBadgeText, { color: '#15803d' }]}>Çözüldü</Text>
                  </View>
                </View>
                <Text style={[styles.taskTitle, { fontSize: rs(15) }]}>{task.title}</Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef4ff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#eef4ff',
  },
  headerTitle: {
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.6,
  },
  loader: { marginTop: 40 },
  errorWrap: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 12,
  },
  errorText: {
    textAlign: 'center',
    color: colors.danger,
  },
  retryBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  retryText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '700',
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.surface,
    fontWeight: '800',
  },
  heroInfo: { flex: 1 },
  code: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  name: {
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  email: {
    color: colors.textMuted,
    marginTop: 4,
  },
  dashedLine: {
    marginTop: 14,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  gridCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minHeight: 88,
  },
  gridLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  gridValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  gridNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  metaBlock: {
    marginTop: 14,
    marginBottom: 8,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginTop: 6,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: '800',
    color: colors.primary,
  },
  countBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },
  emptySection: {
    color: colors.textMuted,
    fontSize: 13,
  },
  emptyBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  emptyBoxText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  taskCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  taskCardDone: {
    opacity: 0.95,
  },
  taskTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskCode: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
  taskBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  taskBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  taskTitle: {
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  taskLocation: {
    color: colors.textMuted,
    lineHeight: 18,
  },
});
