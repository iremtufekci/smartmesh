import { useCallback, useMemo, useState } from 'react';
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
import TrackingCard from '../../components/citizen/TrackingCard';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../constants/theme';
import * as issueService from '../../services/issueService';
import {
  TRACKING_STATUS_FILTERS,
  mapIssueToTracking,
  matchesTrackingFilter,
} from '../../utils/trackingHelpers';

export default function CitizenReportTrackingScreen({ navigation }) {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadIssues = useCallback(async () => {
    if (!user?.id) {
      setIssues([]);
      setLoading(false);
      return;
    }

    setError('');
    try {
      const data = await issueService.getMyTrackingIssues();
      const list = Array.isArray(data) ? data : [];
      setIssues(list.map(mapIssueToTracking));
    } catch {
      setError('Şikayetleriniz yüklenirken bir hata oluştu.');
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadIssues();
    }, [loadIssues]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadIssues();
    setRefreshing(false);
  }, [loadIssues]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      const filterMatch = matchesTrackingFilter(issue, activeFilter);
      if (!filterMatch) return false;
      if (!q) return true;
      return (
        issue.code.toLowerCase().includes(q) ||
        issue.title.toLowerCase().includes(q) ||
        issue.category.toLowerCase().includes(q)
      );
    });
  }, [issues, activeFilter, searchQuery]);

  const openDetail = (issueId) => {
    navigation.getParent()?.navigate('CitizenReportDetail', { issueId });
  };

  return (
    <View style={styles.container}>
      <CitizenMobileHeader userName={user?.name} variant="menu" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <Text style={styles.pageTitle}>Şikayet Takip</Text>
        <Text style={styles.pageSubtitle}>
          Beklemede, atandı ve işlemdeki bildirimleriniz veritabanından anlık olarak listelenir.
        </Text>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Şikayet no veya başlık ara..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {TRACKING_STATUS_FILTERS.map((filter) => {
            const active = activeFilter === filter.id;
            return (
              <Pressable
                key={filter.id}
                style={[styles.filterBtn, active && styles.filterBtnActive]}
                onPress={() => setActiveFilter(filter.id)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {!loading && !error && filteredIssues.length > 0 ? (
          <Text style={styles.resultMeta}>
            {filteredIssues.length} aktif şikayet gösteriliyor
          </Text>
        ) : null}

        {loading ? (
          <View style={styles.emptyBox}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.emptyText}>Şikayetleriniz yükleniyor...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.retryBtn} onPress={() => { setLoading(true); loadIssues(); }}>
              <Text style={styles.retryBtnText}>Tekrar Dene</Text>
            </Pressable>
          </View>
        ) : filteredIssues.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              {activeFilter === 'all' && !searchQuery.trim()
                ? 'Beklemede veya işlemde aktif şikayetiniz bulunmuyor.'
                : 'Seçilen filtreye uygun şikayet bulunamadı.'}
            </Text>
          </View>
        ) : (
          filteredIssues.map((item) => (
            <TrackingCard key={item.id} item={item} onPressDetail={() => openDetail(item.id)} />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1e3a8a',
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingRight: 8,
  },
  resultMeta: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 12,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    backgroundColor: colors.surface,
  },
  filterBtnActive: {
    backgroundColor: '#1e3a8a',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e3a8a',
  },
  filterTextActive: {
    color: colors.surface,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: colors.danger,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#1e3a8a',
  },
  retryBtnText: {
    color: colors.surface,
    fontWeight: '700',
    fontSize: 13,
  },
});
