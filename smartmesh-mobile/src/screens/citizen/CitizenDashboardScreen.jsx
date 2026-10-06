import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import CitizenMobileHeader from '../../components/citizen/CitizenMobileHeader';
import CitizenProfileCard from '../../components/citizen/CitizenProfileCard';
import IssueCard, { QuickReportCard } from '../../components/citizen/IssueCard';
import AppFooter from '../../components/common/AppFooter';
import OpenIssueMap from '../../components/common/OpenIssueMap';
import StatCard from '../../components/citizen/StatCard';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../constants/theme';
import * as issueService from '../../services/issueService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { getFirstName, mapIssueToCard, pickRandomItems } from '../../utils/issueHelpers';
const RANDOM_ISSUE_COUNT = 10;

export default function CitizenDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const firstName = getFirstName(user?.name);

  const [stats, setStats] = useState({ total: 0, urgent: 0, ongoing: 0, completed: 0 });
  const [statsLoading, setStatsLoading] = useState(true);
  const [issues, setIssues] = useState([]);
  const [issuesLoading, setIssuesLoading] = useState(true);
  const [issuesError, setIssuesError] = useState('');
  const [addressQuery, setAddressQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const skipSearchDebounceRef = useRef(true);

  const isSearching = Boolean(addressQuery.trim());

  const loadStats = useCallback(async () => {
    if (!user?.id) {
      setStats({ total: 0, urgent: 0, ongoing: 0, completed: 0 });
      setStatsLoading(false);
      return;
    }

    setStatsLoading(true);
    try {
      const data = await issueService.getMyStats();
      setStats(data);
    } catch {
      setStats({ total: 0, urgent: 0, ongoing: 0, completed: 0 });
    } finally {
      setStatsLoading(false);
    }
  }, [user?.id]);

  const loadIssues = useCallback(async (search = addressQuery, silent = false) => {
    if (!silent) {
      setIssuesLoading(true);
      setIssuesError('');
    }
    try {
      const data = await issueService.getIssues(search);
      setIssues(data);
    } catch (err) {
      if (!silent) {
        setIssuesError(getApiErrorMessage(err, 'Sorunlar yüklenirken bir hata oluştu.'));
        setIssues([]);
      }
    } finally {
      if (!silent) setIssuesLoading(false);
    }
  }, [addressQuery]);

  useFocusEffect(
    useCallback(() => {
      loadStats();
      loadIssues(addressQuery).finally(() => {
        skipSearchDebounceRef.current = false;
      });
      const poll = setInterval(() => loadIssues(addressQuery, true), 12000);
      return () => clearInterval(poll);
    }, [loadStats, loadIssues, addressQuery]),
  );

  useEffect(() => {
    if (skipSearchDebounceRef.current) return undefined;
    const timer = setTimeout(() => {
      loadIssues(addressQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [addressQuery, loadIssues]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadStats(), loadIssues(addressQuery)]);
    setRefreshing(false);
  }, [addressQuery, loadIssues, loadStats]);

  const visibleIssues = useMemo(() => {
    if (isSearching) return issues;
    return pickRandomItems(issues, RANDOM_ISSUE_COUNT);
  }, [issues, isSearching]);

  const issueCards = useMemo(() => visibleIssues.map(mapIssueToCard), [visibleIssues]);

  const openDetail = (issueId) => {
    navigation.getParent()?.navigate('CitizenReportDetail', { issueId });
  };

  const openReportForm = () => {
    navigation.navigate('CitizenReport');
  };

  return (
    <View style={styles.container}>
      <CitizenMobileHeader userName={user?.name || 'Kullanıcı'} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>Merhaba, {firstName}</Text>
          <Text style={styles.greetingSubtitle}>
            Şehrinizin altyapı durumu bugün stabil görünüyor.
          </Text>
        </View>

        <CitizenProfileCard user={user} />

        <View style={styles.statsGrid}>
          <StatCard
            label="TOPLAM RAPOR"
            value={statsLoading ? '...' : String(stats.total ?? 0)}
            variant="default"
          />
          <StatCard
            label="ACİL MÜDAHALE"
            value={statsLoading ? '...' : String(stats.urgent ?? 0)}
            variant="alert"
          />
          <StatCard
            label="DEVAM EDEN"
            value={statsLoading ? '...' : String(stats.ongoing ?? 0)}
            variant="progress"
          />
          <StatCard
            label="TAMAMLANAN"
            value={statsLoading ? '...' : String(stats.completed ?? 0)}
            variant="completed"
          />
        </View>

        <OpenIssueMap issues={issues} onSelect={openDetail} />

        <QuickReportCard onPress={openReportForm} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bölgenizdeki Altyapı Sorunları</Text>
          <Text style={styles.sectionSubtitle}>
            {isSearching
              ? `"${addressQuery.trim()}" aramasına uygun bildirimler listeleniyor.`
              : `Tüm bildirilen sorunlardan rastgele ${RANDOM_ISSUE_COUNT} tanesi gösteriliyor. Adres araması için aşağıyı kullanın.`}
          </Text>

          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Adres, mahalle veya sokak ara..."
              placeholderTextColor={colors.muted}
              value={addressQuery}
              onChangeText={setAddressQuery}
            />
            {addressQuery ? (
              <Pressable hitSlop={8} onPress={() => setAddressQuery('')}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {!issuesLoading && !issuesError && issueCards.length > 0 ? (
            <Text style={styles.resultMeta}>
              {isSearching
                ? `${issues.length} sonuç bulundu`
                : `${Math.min(RANDOM_ISSUE_COUNT, issues.length)} / ${issues.length} bildirim gösteriliyor`}
            </Text>
          ) : null}

          {issuesLoading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.emptyText}>Sorunlar yükleniyor...</Text>
            </View>
          ) : issuesError ? (
            <View style={styles.centerBox}>
              <Text style={styles.errorText}>{issuesError}</Text>
              <Pressable style={styles.retryBtn} onPress={() => loadIssues(addressQuery)}>
                <Text style={styles.retryText}>Tekrar Dene</Text>
              </Pressable>
            </View>
          ) : issueCards.length === 0 ? (
            <View style={styles.centerBox}>
              <Text style={styles.emptyText}>
                {addressQuery.trim()
                  ? `"${addressQuery}" adresine uygun sorun bulunamadı.`
                  : 'Henüz kayıtlı altyapı sorunu bulunmuyor.'}
              </Text>
            </View>
          ) : (
            issueCards.map((card) => (
              <IssueCard key={card.id} {...card} onPress={() => openDetail(card.id)} />
            ))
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
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  greeting: {
    marginBottom: spacing.md,
  },
  greetingTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 6,
  },
  greetingSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: spacing.md,
  },
  section: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
    marginBottom: 14,
  },
  resultMeta: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14,
    color: colors.text,
  },
  centerBox: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    fontSize: 14,
    color: colors.danger,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 8,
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
});
