import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import CitizenMobileHeader from '../../components/citizen/CitizenMobileHeader';
import RequestCard from '../../components/citizen/RequestCard';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../constants/theme';
import * as issueService from '../../services/issueService';
import {
  REQUESTS_PER_PAGE,
  STATUS_FILTERS,
  mapIssueToRequest,
  matchesStatusFilter,
} from '../../utils/requestHelpers';

export default function CitizenRequestsScreen({ navigation }) {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState('Tümü');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const loadRequests = useCallback(async () => {
    if (!user?.id) {
      setRequests([]);
      setLoading(false);
      return;
    }

    setError('');
    try {
      const data = await issueService.getMyIssues();
      const list = Array.isArray(data) ? data : [];
      setRequests(list.map(mapIssueToRequest));
    } catch {
      setError('Talepleriniz yüklenirken bir hata oluştu.');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadRequests();
    }, [loadRequests]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadRequests();
    setRefreshing(false);
  }, [loadRequests]);

  const categoryOptions = useMemo(() => {
    const unique = [...new Set(requests.map((req) => req.category).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b, 'tr-TR'));
  }, [requests]);

  const filteredRequests = useMemo(
    () =>
      requests.filter((req) => {
        const statusMatch = matchesStatusFilter(req, activeFilter);
        const categoryMatch =
          categoryFilter === 'all' ||
          String(req.categoryId) === categoryFilter ||
          req.category.toLowerCase().includes(categoryFilter.toLowerCase());
        return statusMatch && categoryMatch;
      }),
    [requests, activeFilter, categoryFilter],
  );

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / REQUESTS_PER_PAGE));

  const paginatedRequests = useMemo(() => {
    const start = (currentPage - 1) * REQUESTS_PER_PAGE;
    return filteredRequests.slice(start, start + REQUESTS_PER_PAGE);
  }, [filteredRequests, currentPage]);

  const rangeStart = filteredRequests.length === 0 ? 0 : (currentPage - 1) * REQUESTS_PER_PAGE + 1;
  const rangeEnd = Math.min(currentPage * REQUESTS_PER_PAGE, filteredRequests.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, categoryFilter, requests.length]);

  const goToPage = (page) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const categoryLabel =
    categoryFilter === 'all'
      ? 'Kategori Seçin'
      : categoryOptions.find((c) => c.toLowerCase() === categoryFilter) || 'Kategori Seçin';

  const openDetail = (issueId) => {
    navigation.getParent()?.navigate('CitizenReportDetail', { issueId });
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
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Taleplerim</Text>
          <Text style={styles.pageSubtitle}>
            Altyapı, çevre ve sosyal yardım taleplerinizi buradan takip edebilir, geçmiş başvurularınızın
            durumunu anlık olarak görüntüleyebilirsiniz.
          </Text>
          <Pressable style={styles.newRequestBtn} onPress={() => navigation.navigate('CitizenReport')}>
            <View style={styles.newRequestIconWrap}>
              <Text style={styles.newRequestPlus}>+</Text>
            </View>
            <Text style={styles.newRequestText}>Yeni Talep Oluştur</Text>
          </Pressable>
        </View>

        <View style={styles.listSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statusFilters}
          >
            {STATUS_FILTERS.map((filter) => {
              const active = activeFilter === filter;
              const shortLabel = filter === 'İptal Edildi' ? 'İptal' : filter;
              return (
                <Pressable
                  key={filter}
                  style={[styles.filterBtn, active && styles.filterBtnActive]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text style={[styles.filterBtnText, active && styles.filterBtnTextActive]}>
                    {shortLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable style={styles.categorySelect} onPress={() => setCategoryModalVisible(true)}>
            <Text style={[styles.categorySelectText, categoryFilter !== 'all' && styles.categorySelected]}>
              {categoryLabel}
            </Text>
            <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
          </Pressable>

          {!loading && !error && filteredRequests.length > 0 ? (
            <Text style={styles.resultMeta}>
              Toplam {filteredRequests.length} talep listeleniyor
            </Text>
          ) : null}

          {loading ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.emptyText}>Talepleriniz yükleniyor...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyBox}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable style={styles.retryBtn} onPress={() => { setLoading(true); loadRequests(); }}>
                <Text style={styles.retryBtnText}>Tekrar Dene</Text>
              </Pressable>
            </View>
          ) : filteredRequests.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                {activeFilter === 'Tümü' && categoryFilter === 'all'
                  ? 'Henüz bir talep oluşturmadınız.'
                  : 'Seçilen filtreye uygun talep bulunamadı.'}
              </Text>
            </View>
          ) : (
            paginatedRequests.map((req) => (
              <RequestCard key={req.id} request={req} onPressDetail={() => openDetail(req.id)} />
            ))
          )}

          {!loading && !error && filteredRequests.length > 0 && (
            <View style={styles.pagination}>
              <Text style={styles.paginationInfo}>
                {rangeStart}–{rangeEnd} / {filteredRequests.length} kayıt
                {totalPages > 1 ? ` · Sayfa ${currentPage} / ${totalPages}` : ''}
              </Text>

              {totalPages > 1 && (
                <View style={styles.paginationBtns}>
                  <Pressable
                    style={[styles.pageBtn, currentPage === 1 && styles.pageBtnDisabled]}
                    onPress={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <Text style={styles.pageBtnText}>‹</Text>
                  </Pressable>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Pressable
                      key={page}
                      style={[styles.pageBtn, page === currentPage && styles.pageBtnActive]}
                      onPress={() => goToPage(page)}
                    >
                      <Text
                        style={[styles.pageBtnText, page === currentPage && styles.pageBtnTextActive]}
                      >
                        {page}
                      </Text>
                    </Pressable>
                  ))}

                  <Pressable
                    style={[styles.pageBtn, currentPage === totalPages && styles.pageBtnDisabled]}
                    onPress={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <Text style={styles.pageBtnText}>›</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={categoryModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCategoryModalVisible(false)} />
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Kategori Seçin</Text>
            <ScrollView>
              <Pressable
                style={styles.modalOption}
                onPress={() => {
                  setCategoryFilter('all');
                  setCategoryModalVisible(false);
                }}
              >
                <Text style={styles.modalOptionText}>Tüm Kategoriler</Text>
              </Pressable>
              {categoryOptions.map((category) => (
                <Pressable
                  key={category}
                  style={styles.modalOption}
                  onPress={() => {
                    setCategoryFilter(category.toLowerCase());
                    setCategoryModalVisible(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{category}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef4ff',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  pageHeader: {
    marginBottom: spacing.md,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: 16,
  },
  newRequestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1e3a8a',
    borderRadius: 10,
    paddingVertical: 14,
    shadowColor: '#1e3a8a',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  newRequestIconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newRequestPlus: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
    marginTop: -1,
  },
  newRequestText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
  listSection: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
  },
  statusFilters: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    paddingRight: 8,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: colors.surface,
  },
  filterBtnActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  filterBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  filterBtnTextActive: {
    color: colors.surface,
  },
  categorySelect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  categorySelectText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  categorySelected: {
    color: colors.text,
    fontWeight: '600',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 32,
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
  resultMeta: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 12,
  },
  pagination: {
    marginTop: 8,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    gap: 12,
  },
  paginationInfo: {
    fontSize: 12,
    color: colors.textMuted,
  },
  paginationBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  pageBtn: {
    minWidth: 32,
    height: 32,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
  },
  pageBtnActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  pageBtnDisabled: {
    opacity: 0.45,
  },
  pageBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  pageBtnTextActive: {
    color: colors.surface,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 32,
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  modalOption: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalOptionText: {
    fontSize: 15,
    color: colors.text,
  },
});
