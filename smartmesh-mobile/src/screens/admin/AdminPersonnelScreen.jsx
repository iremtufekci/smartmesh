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
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AdminMobileHeader from '../../components/admin/AdminMobileHeader';
import AdminPersonnelListItem from '../../components/admin/AdminPersonnelListItem';
import AdminPersonnelMetricCard from '../../components/admin/AdminPersonnelMetricCard';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as adminService from '../../services/adminService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import {
  computePersonnelStats,
  filterPersonnelWorkers,
  mapWorkerToPersonnelRow,
  PERSONNEL_STATUS_FILTERS,
} from '../../utils/adminPersonnelHelpers';
import { useResponsive } from '../../utils/responsive';

export default function AdminPersonnelScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadWorkers = useCallback(async () => {
    if (!user?.id) {
      setWorkers([]);
      setLoading(false);
      return;
    }

    setError('');
    try {
      const data = await adminService.getWorkers();
      setWorkers(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Personel listesi yüklenirken bir hata oluştu.'));
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadWorkers();
    }, [loadWorkers]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWorkers();
    setRefreshing(false);
  }, [loadWorkers]);

  const stats = useMemo(() => computePersonnelStats(workers), [workers]);
  const filteredWorkers = useMemo(
    () => filterPersonnelWorkers(workers, searchQuery, statusFilter).map(mapWorkerToPersonnelRow),
    [workers, searchQuery, statusFilter],
  );

  const handleProfilePress = (worker) => {
    navigation.navigate('AdminPersonnelProfile', { workerId: worker.id });
  };

  return (
    <View style={styles.container}>
      <AdminMobileHeader userName={user?.name} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingTop: rs(16),
          paddingBottom: bottomScrollPadding + rs(16),
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <Text style={[styles.breadcrumb, { fontSize: rs(11) }]}>Personel Yönetimi</Text>
        <Text style={[styles.title, { fontSize: rs(isSmall ? 22 : 26) }]}>Saha Personeli</Text>
        <Text style={[styles.subtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
          Çalışan saha personelini görüntüleyin ve profillerini inceleyin.
        </Text>

        <View style={styles.metricsGrid}>
          <AdminPersonnelMetricCard
            label="Toplam Personel"
            value={String(stats.total)}
            variant="navy"
            loading={loading}
          />
          <AdminPersonnelMetricCard
            label="Müsait"
            value={String(stats.available)}
            variant="blue"
            loading={loading}
          />
          <AdminPersonnelMetricCard
            label="Atandı"
            value={String(stats.assigned)}
            variant="lightBlue"
            loading={loading}
          />
          <AdminPersonnelMetricCard
            label="Meşgul"
            value={String(stats.busy)}
            variant="red"
            loading={loading}
          />
        </View>

        <View style={[styles.listCard, { padding: rs(16), borderRadius: rs(14) }]}>
          <Text style={[styles.listTitle, { fontSize: rs(16) }]}>Çalışan Personeller</Text>

          <View style={[styles.searchWrap, { borderRadius: rs(12), marginTop: rs(12) }]}>
            <Ionicons name="search-outline" size={rs(18)} color={colors.textMuted} />
            <TextInput
              style={[styles.searchInput, { fontSize: rs(14), paddingVertical: rs(12) }]}
              placeholder="Ad, e-posta veya ID ara..."
              placeholderTextColor="#94a3b8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.filterRow, { marginTop: rs(12) }]}
          >
            {PERSONNEL_STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.id;
              return (
                <Pressable
                  key={filter.id}
                  style={[
                    styles.filterChip,
                    active && styles.filterChipActive,
                    { paddingHorizontal: rs(12), paddingVertical: rs(8), borderRadius: rs(18) },
                  ]}
                  onPress={() => setStatusFilter(filter.id)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      { fontSize: rs(11) },
                      active && styles.filterTextActive,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {error ? (
            <View style={styles.errorWrap}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable style={styles.retryBtn} onPress={() => { setLoading(true); loadWorkers(); }}>
                <Text style={styles.retryText}>Tekrar Dene</Text>
              </Pressable>
            </View>
          ) : null}

          {loading && !refreshing ? (
            <ActivityIndicator style={styles.loader} color={colors.primary} />
          ) : filteredWorkers.length === 0 ? (
            <Text style={styles.emptyText}>Filtreye uygun personel bulunamadı.</Text>
          ) : (
            <View style={{ marginTop: rs(14) }}>
              {filteredWorkers.map((item) => (
                <AdminPersonnelListItem
                  key={item.id}
                  worker={item}
                  onProfilePress={handleProfilePress}
                />
              ))}
            </View>
          )}

          <View style={styles.footerCount}>
            <Text style={[styles.footerText, { fontSize: rs(12) }]}>
              {filteredWorkers.length} / {workers.length} personel gösteriliyor
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  loader: { marginVertical: 20 },
  breadcrumb: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 4,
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
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  listTitle: {
    fontWeight: '800',
    color: colors.text,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
  },
  filterRow: {
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#dbeafe',
    borderColor: '#93c5fd',
  },
  filterText: {
    fontWeight: '700',
    color: colors.textMuted,
  },
  filterTextActive: {
    color: colors.primary,
  },
  errorWrap: {
    marginTop: 10,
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
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 16,
    fontSize: 14,
  },
  footerCount: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 12,
    marginTop: 8,
  },
  footerText: {
    color: colors.textMuted,
    textAlign: 'center',
  },
});
