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
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AppFooter from '../../components/common/AppFooter';
import OpenIssueMap from '../../components/common/OpenIssueMap';
import AdminMobileHeader from '../../components/admin/AdminMobileHeader';
import AdminNotificationCard from '../../components/admin/AdminNotificationCard';
import AdminStatCard from '../../components/admin/AdminStatCard';
import CategoryDonutChart from '../../components/admin/CategoryDonutChart';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as issueService from '../../services/issueService';
import { buildAdminStatCards, mapAdminRecentIssue } from '../../utils/adminHelpers';
import { useResponsive } from '../../utils/responsive';

const EMPTY_STATS = {
  pending: 0,
  inReview: 0,
  resolved: 0,
  successRate: 0,
  categoryDistribution: [],
  recentIssues: [],
};

export default function AdminDashboardScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [issues, setIssues] = useState([]);

  const loadStats = useCallback(async () => {
    if (!user?.id) {
      setStats(EMPTY_STATS);
      setLoading(false);
      return;
    }

    setError('');
    try {
      const [data, issueList] = await Promise.all([
        issueService.getAdminStats(),
        issueService.getIssues(),
      ]);
      setStats(data);
      setIssues(issueList);
    } catch {
      setError('İstatistikler yüklenemedi.');
      setStats(EMPTY_STATS);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadStats();
      const poll = setInterval(() => loadStats(), 12000);
      return () => clearInterval(poll);
    }, [loadStats]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }, [loadStats]);

  const statCards = useMemo(() => buildAdminStatCards(stats, loading), [stats, loading]);
  const recentNotifications = useMemo(
    () => (stats.recentIssues || []).slice(0, 4).map(mapAdminRecentIssue),
    [stats.recentIssues],
  );

  const openIssue = (issueId) => {
    navigation.navigate('AdminIssueDetail', { issueId });
  };

  return (
    <View style={styles.container}>
      <AdminMobileHeader userName={user?.name} />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: bottomScrollPadding + rs(80),
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <Text style={[styles.title, { fontSize: rs(isSmall ? 22 : 26) }]}>Sistem Özeti</Text>
        <Text style={[styles.subtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
          Kentsel altyapı raporları ve aktif iş gücü durumu — veriler veritabanından gelir.
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.retryBtn} onPress={() => { setLoading(true); loadStats(); }}>
              <Text style={styles.retryBtnText}>Tekrar Dene</Text>
            </Pressable>
          </View>
        ) : null}

        {statCards.map((card) => (
          <AdminStatCard key={card.id} {...card} />
        ))}

        <OpenIssueMap issues={issues} onSelect={openIssue} />

        <View style={[styles.card, { padding: rs(16), borderRadius: rs(14) }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { fontSize: rs(15) }]}>Kategori Dağılımı</Text>
            <Text style={styles.infoBtn}>ⓘ</Text>
          </View>
          <CategoryDonutChart categories={stats.categoryDistribution} loading={loading} />
        </View>

        <View style={[styles.card, { padding: rs(16), borderRadius: rs(14) }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { fontSize: rs(15) }]}>Son Bildirimler</Text>
            <Pressable hitSlop={8} onPress={() => navigation.navigate('AdminReports')}>
              <Text style={[styles.viewAll, { fontSize: rs(11) }]}>TÜMÜNÜ GÖR</Text>
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.loadingText}>Son bildirimler yükleniyor...</Text>
            </View>
          ) : recentNotifications.length === 0 ? (
            <Text style={styles.loadingText}>Henüz bildirim bulunmuyor.</Text>
          ) : (
            recentNotifications.map((item) => (
              <AdminNotificationCard key={item.id} {...item} />
            ))
          )}
        </View>
        <AppFooter />
      </ScrollView>

      <Pressable style={[styles.fab, { right: horizontalPadding, bottom: rs(88) }]}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  scroll: {
    paddingTop: 16,
  },
  title: {
    fontWeight: '800',
    color: colors.text,
    marginBottom: 6,
  },
  subtitle: {
    color: colors.textMuted,
    marginBottom: 16,
  },
  errorBox: {
    marginBottom: 12,
    gap: 8,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  retryBtnText: {
    color: colors.surface,
    fontWeight: '700',
    fontSize: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontWeight: '700',
    color: colors.text,
  },
  infoBtn: {
    color: colors.textMuted,
    fontSize: 14,
  },
  viewAll: {
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 12,
  },
  fab: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  fabText: {
    color: colors.surface,
    fontSize: 28,
    fontWeight: '300',
    marginTop: -2,
  },
});
