import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppFooter from '../../components/common/AppFooter';
import SuperAdminActivityLog from '../../components/superadmin/SuperAdminActivityLog';
import SuperAdminIssueRow from '../../components/superadmin/SuperAdminIssueRow';
import SuperAdminMobileHeader from '../../components/superadmin/SuperAdminMobileHeader';
import SuperAdminStatCard from '../../components/superadmin/SuperAdminStatCard';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as superAdminService from '../../services/superAdminService';
import {
  buildSuperAdminStatCardSkeletons,
  buildSuperAdminStatCards,
  mapSuperAdminIssueRow,
  mapSuperAdminLog,
} from '../../utils/superAdminHelpers';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminDashboardScreen() {
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [recentIssues, setRecentIssues] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(true);
  const [issuesLoading, setIssuesLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [logsError, setLogsError] = useState('');
  const [issuesError, setIssuesError] = useState('');

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      const statsData = await superAdminService.getSuperAdminStats();
      setStats(statsData);
    } catch {
      setStats(null);
      setStatsError('Dashboard istatistikleri yüklenemedi.');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadLogs = useCallback(async () => {
    setLogsLoading(true);
    setLogsError('');
    try {
      const logsData = await superAdminService.getDashboardActivityLogs(4);
      setLogs(logsData);
    } catch {
      setLogs([]);
      setLogsError('Sistem logları yüklenemedi.');
    } finally {
      setLogsLoading(false);
    }
  }, []);

  const loadRecentIssues = useCallback(async () => {
    setIssuesLoading(true);
    setIssuesError('');
    try {
      const issuesData = await superAdminService.getRecentInfrastructureIssues(4);
      setRecentIssues(issuesData);
    } catch {
      setRecentIssues([]);
      setIssuesError('Son bildirimler yüklenemedi.');
    } finally {
      setIssuesLoading(false);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    await Promise.all([loadStats(), loadLogs(), loadRecentIssues()]);
  }, [loadStats, loadLogs, loadRecentIssues]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const statCards = useMemo(() => {
    if (statsLoading && !stats) return buildSuperAdminStatCardSkeletons();
    return buildSuperAdminStatCards(stats);
  }, [stats, statsLoading]);

  const activityLogs = useMemo(() => logs.map(mapSuperAdminLog), [logs]);
  const issueRows = useMemo(() => recentIssues.map(mapSuperAdminIssueRow), [recentIssues]);

  return (
    <View style={styles.container}>
      <SuperAdminMobileHeader userName={user?.name} />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: bottomScrollPadding + rs(80),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { fontSize: rs(isSmall ? 22 : 26) }]}>Sistem Genel Bakış</Text>
        <Text style={[styles.subtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
          Canlı sistem metrikleri, bildirimler ve altyapı durumu.
        </Text>

        {statsError ? <Text style={styles.errorText}>{statsError}</Text> : null}

        {statCards.map((card) => (
          <SuperAdminStatCard key={card.id} {...card} />
        ))}

        {stats ? (
          <View style={[styles.card, { padding: rs(16), borderRadius: rs(12) }]}>
            <View style={styles.userStatsRow}>
              <View style={styles.userStatsCol}>
                <Text style={[styles.userStat, { fontSize: rs(13) }]}>
                  Toplam kullanıcı: <Text style={styles.userStatBold}>{stats.users.total}</Text>
                </Text>
                <Text style={[styles.userStat, { fontSize: rs(13), marginTop: rs(6) }]}>
                  Vatandaş: <Text style={styles.userStatBold}>{stats.users.citizens}</Text>
                </Text>
                <Text style={[styles.userStat, { fontSize: rs(13), marginTop: rs(6) }]}>
                  Toplam bildirim: <Text style={styles.userStatBold}>{stats.totalIssues}</Text>
                </Text>
              </View>
              <View style={styles.userStatsCol}>
                <Text style={[styles.userStat, { fontSize: rs(13) }]}>
                  Admin: <Text style={styles.userStatBold}>{stats.users.admins}</Text>
                </Text>
                <Text style={[styles.userStat, { fontSize: rs(13), marginTop: rs(6) }]}>
                  Personel: <Text style={styles.userStatBold}>{stats.users.workers}</Text>
                </Text>
                <Text style={[styles.userStat, { fontSize: rs(13), marginTop: rs(6) }]}>
                  Çözülen: <Text style={styles.userStatBold}>{stats.resolved}</Text>
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        <View style={[styles.card, { padding: rs(16), borderRadius: rs(12), marginTop: rs(4) }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { fontSize: rs(15) }]}>Sistem Aktivite Logları</Text>
            <Pressable hitSlop={8} onPress={loadLogs} disabled={logsLoading}>
              <Ionicons
                name="refresh-outline"
                size={rs(18)}
                color={logsLoading ? colors.textMuted : colors.primary}
              />
            </Pressable>
          </View>

          {logsError ? <Text style={styles.emptyText}>{logsError}</Text> : null}
          {logsLoading ? (
            <Text style={styles.emptyText}>Loglar yükleniyor...</Text>
          ) : activityLogs.length === 0 ? (
            <Text style={styles.emptyText}>Henüz sistem logu bulunmuyor.</Text>
          ) : (
            activityLogs.map((log) => <SuperAdminActivityLog key={log.id} {...log} />)
          )}
        </View>

        <View style={[styles.card, { padding: rs(16), borderRadius: rs(12), marginTop: rs(12) }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { fontSize: rs(15) }]}>Son Altyapı Bildirimleri</Text>
            <Pressable hitSlop={8} onPress={loadRecentIssues} disabled={issuesLoading}>
              <Ionicons
                name="refresh-outline"
                size={rs(18)}
                color={issuesLoading ? colors.textMuted : colors.primary}
              />
            </Pressable>
          </View>

          <Text style={[styles.recordCount, { fontSize: rs(11), marginBottom: rs(8) }]}>
            {issuesLoading ? 'Yükleniyor...' : `${issueRows.length} kayıt`}
          </Text>

          <View style={[styles.tableHeader, { paddingVertical: rs(8) }]}>
            <Text style={[styles.th, { fontSize: rs(9), width: rs(56) }]}>BİLDİRİM ID</Text>
            <Text style={[styles.th, { fontSize: rs(9), flex: 1 }]}>KATEGORİ</Text>
            <Text style={[styles.th, { fontSize: rs(9) }]}>DURUM</Text>
          </View>

          {issuesError ? <Text style={styles.emptyText}>{issuesError}</Text> : null}
          {issuesLoading ? (
            <Text style={styles.emptyText}>Bildirimler yükleniyor...</Text>
          ) : issueRows.length === 0 ? (
            <Text style={styles.emptyText}>Henüz bildirim kaydı yok.</Text>
          ) : (
            issueRows.map((issue) => <SuperAdminIssueRow key={issue.id} {...issue} />)
          )}
        </View>
        <AppFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingTop: 16,
  },
  title: {
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 16,
  },
  errorText: {
    color: colors.danger,
    marginBottom: 12,
    fontSize: 13,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: '700',
    color: colors.text,
  },
  recordCount: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  userStatsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  userStatsCol: {
    flex: 1,
  },
  userStat: {
    color: colors.textMuted,
  },
  userStatBold: {
    color: colors.text,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    paddingVertical: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 8,
  },
  th: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
