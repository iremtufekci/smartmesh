import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AdminFilterChip from '../../components/admin/AdminFilterChip';
import AdminReportCard from '../../components/admin/AdminReportCard';
import AdminReportsHeader from '../../components/admin/AdminReportsHeader';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as adminService from '../../services/adminService';
import * as issueService from '../../services/issueService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { mapIssueToAdminReport } from '../../utils/adminReportHelpers';
import { useResponsive } from '../../utils/responsive';

const URGENCY_OPTIONS = [
  { id: 'any', label: 'Tümü' },
  { id: 'high', label: 'Kritik' },
  { id: 'medium', label: 'Orta' },
  { id: 'low', label: 'Düşük' },
];

const STATUS_OPTIONS = [
  { id: 'all', label: 'Tüm Durumlar' },
  { id: 'pending', label: 'Beklemede' },
  { id: 'assigned', label: 'Atandı' },
  { id: 'in_progress', label: 'İşlemde' },
  { id: 'resolved', label: 'Çözüldü' },
];

export default function AdminReportsScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding } = useResponsive();

  const [categories, setCategories] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [urgencyFilter, setUrgencyFilter] = useState('any');
  const [statusFilter, setStatusFilter] = useState('all');
  const skipDebounceRef = useRef(true);

  const loadCategories = useCallback(async () => {
    try {
      const data = await adminService.getCategories();
      setCategories(data);
    } catch {
      setCategories([]);
    }
  }, []);

  const fetchReports = useCallback(async () => {
    if (!user?.id) {
      setIssues([]);
      setLoading(false);
      return;
    }

    setError('');
    try {
      const data = await issueService.getAdminReports({
        search: searchQuery,
        categoryId: categoryFilter,
        aiPriority: urgencyFilter,
        status: statusFilter,
      });
      setIssues(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Raporlar yüklenirken bir hata oluştu.'));
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id, searchQuery, categoryFilter, urgencyFilter, statusFilter]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadCategories();
      fetchReports().finally(() => {
        skipDebounceRef.current = false;
      });
    }, [loadCategories, fetchReports]),
  );

  useEffect(() => {
    if (!user?.id || skipDebounceRef.current) return undefined;
    const timer = setTimeout(() => {
      setLoading(true);
      fetchReports();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, categoryFilter, urgencyFilter, statusFilter, user?.id, fetchReports]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadCategories(), fetchReports()]);
    setRefreshing(false);
  }, [loadCategories, fetchReports]);

  const reports = useMemo(() => issues.map(mapIssueToAdminReport), [issues]);

  const categoryLabel =
    categoryFilter === 'all'
      ? 'Tümü'
      : categories.find((c) => String(c.id) === String(categoryFilter))?.name || 'Tümü';

  const urgencyLabel = URGENCY_OPTIONS.find((o) => o.id === urgencyFilter)?.label || 'Tümü';
  const statusLabel = STATUS_OPTIONS.find((o) => o.id === statusFilter)?.label || 'Tüm Durumlar';

  const openCategoryPicker = () => {
    const options = [{ text: 'Tüm Kategoriler', onPress: () => setCategoryFilter('all') }];
    categories.forEach((cat) => {
      options.push({ text: cat.name, onPress: () => setCategoryFilter(String(cat.id)) });
    });
    options.push({ text: 'İptal', style: 'cancel' });
    Alert.alert('Kategori', 'Filtre seçin', options);
  };

  const openUrgencyPicker = () => {
    Alert.alert(
      'Aciliyet',
      'Filtre seçin',
      URGENCY_OPTIONS.map((opt) => ({
        text: opt.label,
        onPress: () => setUrgencyFilter(opt.id),
      })).concat([{ text: 'İptal', style: 'cancel' }]),
    );
  };

  const openStatusPicker = () => {
    Alert.alert(
      'Durum',
      'Filtre seçin',
      STATUS_OPTIONS.map((opt) => ({
        text: opt.label,
        onPress: () => setStatusFilter(opt.id),
      })).concat([{ text: 'İptal', style: 'cancel' }]),
    );
  };

  const handleAssignPress = (report) => {
    navigation.navigate('AdminAssignPersonnel', { issueId: report.id });
  };

  return (
    <View style={styles.container}>
      <AdminReportsHeader userName={user?.name} />

      <View style={[styles.searchSection, { paddingHorizontal: horizontalPadding }]}>
        <View style={[styles.searchWrap, { borderRadius: rs(12), paddingHorizontal: rs(12) }]}>
          <Ionicons name="search-outline" size={rs(18)} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { fontSize: rs(14), paddingVertical: rs(12) }]}
            placeholder="ID, başlık veya adres ara..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filtersRow}>
          <AdminFilterChip label="Kategori" value={categoryLabel} onPress={openCategoryPicker} />
          <AdminFilterChip label="Aciliyet" value={urgencyLabel} onPress={openUrgencyPicker} />
          <AdminFilterChip label="Durum" value={statusLabel} onPress={openStatusPicker} />
        </View>
      </View>

      <View style={[styles.listHeader, { paddingHorizontal: horizontalPadding }]}>
        <Text style={[styles.listTitle, { fontSize: rs(20) }]}>Aktif Raporlar</Text>
        <Text style={[styles.resultCount, { fontSize: rs(11) }]}>
          {loading ? '...' : `${reports.length} Rapor`}
        </Text>
      </View>

      {error ? (
        <View style={[styles.errorWrap, { paddingHorizontal: horizontalPadding }]}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryBtn} onPress={() => { setLoading(true); fetchReports(); }}>
            <Text style={styles.retryText}>Tekrar Dene</Text>
          </Pressable>
        </View>
      ) : null}

      {loading && !refreshing ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{
            paddingHorizontal: horizontalPadding,
            paddingBottom: bottomScrollPadding + rs(20),
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
          }
          renderItem={({ item }) => (
            <AdminReportCard report={item} onAssignPress={handleAssignPress} />
          )}
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.emptyText}>Filtreye uygun rapor bulunamadı.</Text>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  searchSection: {
    backgroundColor: colors.surface,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 18,
    paddingBottom: 10,
  },
  listTitle: {
    fontWeight: '800',
    color: colors.text,
  },
  resultCount: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  errorWrap: {
    marginBottom: 8,
    gap: 8,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  retryText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '700',
  },
  loader: {
    marginTop: 40,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 24,
    fontSize: 14,
  },
});
