import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppFooter from '../../components/common/AppFooter';
import PersonnelMapCard from '../../components/personnel/PersonnelMapCard';
import PersonnelMobileHeader from '../../components/personnel/PersonnelMobileHeader';
import PersonnelStatCard from '../../components/personnel/PersonnelStatCard';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as issueService from '../../services/issueService';
import { getFirstName } from '../../utils/issueHelpers';
import { useResponsive } from '../../utils/responsive';

export default function PersonnelDashboardScreen() {
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();
  const firstName = getFirstName(user?.name || 'Ahmet');

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await issueService.getPersonnelStats();
      setStats(data);
    } catch {
      setError('Görev istatistikleri yüklenirken bir hata oluştu.');
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const assigned = stats?.assigned ?? 0;
  const completed = stats?.completed ?? 0;
  const highPriority = stats?.highPriority ?? 0;
  const completionRate = stats?.completionRate ?? 0;
  const assignedTrend = stats?.assignedTrend ?? 0;

  const trendText =
    assignedTrend > 0
      ? `↑ Son 24 saatte +${assignedTrend}`
      : assignedTrend < 0
        ? `↓ Son 24 saatte ${assignedTrend}`
        : 'Son 24 saatte değişim yok';

  const handleRefreshLocation = () => {
    Alert.alert('Konum', 'Saha konumu güncellendi. (Demo mod)');
  };

  return (
    <View style={styles.container}>
      <PersonnelMobileHeader userName={user?.name} />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: bottomScrollPadding + rs(16),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.dutyBadge, { marginTop: rs(12) }]}>
          <View style={styles.dutyDot} />
          <Text style={[styles.dutyText, { fontSize: rs(10) }]}>GÖREVDE AKTİF</Text>
        </View>

        <Text style={[styles.sectionLabel, { fontSize: rs(11), marginTop: rs(14) }]}>
          SAHA OPERASYONLARI
        </Text>
        <Text style={[styles.greeting, { fontSize: rs(isSmall ? 24 : 28) }]}>
          Hoş geldin, {firstName}.
        </Text>
        <Text style={[styles.greetingSub, { fontSize: rs(14), marginBottom: rs(16) }]}>
          {loading ? 'Görev bilgileri yükleniyor...' : `Şu anda ${assigned} aktif görevin var.`}
        </Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <PersonnelStatCard
          label="ATANAN GÖREVLER"
          value={String(assigned).padStart(2, '0')}
          variant="assigned"
          footer={loading ? undefined : trendText}
          footerTone={assignedTrend >= 0 ? 'up' : 'down'}
          loading={loading}
        />
        <PersonnelStatCard
          label="TAMAMLANAN"
          value={String(completed).padStart(2, '0')}
          variant="completed"
          showProgress
          progress={loading ? 0 : completionRate}
          loading={loading}
        />
        <PersonnelStatCard
          label="YÜKSEK ÖNCELİK"
          value={String(highPriority).padStart(2, '0')}
          variant="priority"
          footer={loading ? undefined : highPriority > 0 ? '● Dikkat gerektiriyor' : 'Acil görev yok'}
          loading={loading}
        />

        <PersonnelMapCard onRefresh={handleRefreshLocation} />
        <AppFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  dutyBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dutyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#22c55e',
  },
  dutyText: {
    color: '#15803d',
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  sectionLabel: {
    color: '#38bdf8',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  greeting: {
    fontWeight: '800',
    color: colors.text,
    marginTop: 6,
  },
  greetingSub: {
    color: colors.textMuted,
    marginTop: 6,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    marginBottom: 10,
  },
});
