import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AdminWorkerCard from '../../components/admin/AdminWorkerCard';
import { colors } from '../../constants/theme';
import * as adminService from '../../services/adminService';
import * as issueService from '../../services/issueService';
import {
  getIssueLocationText,
  isIssueAssigned,
  isWorkerAssignable,
  mapWorkerToCard,
  matchesWorkerFilter,
  WORKER_STATUS_FILTERS,
} from '../../utils/adminReportHelpers';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { useResponsive } from '../../utils/responsive';

export default function AdminAssignPersonnelScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { rs, horizontalPadding } = useResponsive();
  const issueId = route.params?.issueId;

  const [issue, setIssue] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignLoading, setAssignLoading] = useState(false);
  const [error, setError] = useState('');
  const [workerFilter, setWorkerFilter] = useState('all');
  const [workerSearch, setWorkerSearch] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState(null);

  const loadData = useCallback(async () => {
    if (!issueId) return;
    setLoading(true);
    setError('');
    setSelectedWorkerId(null);
    try {
      const [issueData, workerData] = await Promise.all([
        issueService.getIssueById(issueId),
        adminService.getWorkers(),
      ]);
      setIssue(issueData);
      setWorkers(workerData);

      if (isIssueAssigned(issueData)) {
        setError('Bu görev zaten bir personele atanmış.');
        return;
      }

      const firstAssignable = workerData.find((w) => isWorkerAssignable(w));
      if (firstAssignable) setSelectedWorkerId(firstAssignable.id);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Veriler yüklenemedi.'));
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredWorkers = useMemo(() => {
    const q = workerSearch.trim().toLowerCase();
    return workers
      .filter((w) => matchesWorkerFilter(w, workerFilter))
      .filter(
        (w) =>
          !q ||
          w.name.toLowerCase().includes(q) ||
          w.email.toLowerCase().includes(q),
      )
      .map(mapWorkerToCard);
  }, [workers, workerFilter, workerSearch]);

  const handleAssign = async () => {
    if (!selectedWorkerId || !issueId) return;
    const worker = workers.find((w) => w.id === selectedWorkerId);
    if (!worker || !isWorkerAssignable(worker)) {
      Alert.alert('Uyarı', 'Meşgul personele atama yapılamaz.');
      return;
    }

    setAssignLoading(true);
    try {
      await issueService.assignWorker(issueId, selectedWorkerId);
      Alert.alert('Başarılı', `${worker.name} göreve atandı.`, [
        { text: 'Tamam', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Hata', getApiErrorMessage(err, 'Personel atanırken bir hata oluştu.'));
    } finally {
      setAssignLoading(false);
    }
  };

  const locationText = issue ? getIssueLocationText(issue) : '';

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
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={rs(22)} color={colors.primary} />
        </Pressable>
        <Text style={[styles.headerTitle, { fontSize: rs(17) }]}>Personel Ata</Text>
        <View style={{ width: rs(28) }} />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: horizontalPadding,
              paddingBottom: insets.bottom + rs(100),
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {issue ? (
              <View style={[styles.summaryCard, { padding: rs(16), borderRadius: rs(14) }]}>
                <View style={styles.summaryHead}>
                  <View style={styles.summaryLabelRow}>
                    <View style={styles.summaryDot} />
                    <Text style={[styles.summaryLabel, { fontSize: rs(10) }]}>RAPOR ÖZETİ</Text>
                  </View>
                  <Text style={[styles.smCode, { fontSize: rs(12) }]}>SM-{issue.id}</Text>
                </View>
                <Text style={[styles.summaryTitle, { fontSize: rs(16), marginTop: rs(10) }]}>
                  {issue.title}
                </Text>
                <View style={[styles.locationRow, { marginTop: rs(8) }]}>
                  <Ionicons name="location-outline" size={rs(14)} color={colors.textMuted} />
                  <Text style={[styles.locationText, { fontSize: rs(12) }]}>{locationText}</Text>
                </View>
              </View>
            ) : null}

            {issue && isIssueAssigned(issue) ? (
              <View style={styles.assignedBanner}>
                <Text style={styles.assignedBannerLabel}>Personel Atandı</Text>
                <Text style={styles.assignedBannerName}>{issue.assignedWorker?.name}</Text>
              </View>
            ) : null}

            <Text style={[styles.sectionLabel, { fontSize: rs(10), marginTop: rs(18) }]}>
              SAHA PERSONELİ
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {WORKER_STATUS_FILTERS.map((filter) => {
                const active = workerFilter === filter.id;
                return (
                  <Pressable
                    key={filter.id}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                      { paddingHorizontal: rs(14), paddingVertical: rs(8), borderRadius: rs(18) },
                    ]}
                    onPress={() => setWorkerFilter(filter.id)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        { fontSize: rs(12) },
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {filter.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={[styles.searchWrap, { borderRadius: rs(12), marginTop: rs(12) }]}>
              <Ionicons name="search-outline" size={rs(18)} color={colors.textMuted} />
              <TextInput
                style={[styles.searchInput, { fontSize: rs(14), paddingVertical: rs(12) }]}
                placeholder="Personel ara..."
                placeholderTextColor="#94a3b8"
                value={workerSearch}
                onChangeText={setWorkerSearch}
              />
            </View>

            {filteredWorkers.length === 0 ? (
              <Text style={styles.emptyWorkers}>Personel bulunamadı.</Text>
            ) : (
              <View style={{ marginTop: rs(14) }}>
                {filteredWorkers.map((item) => (
                  <AdminWorkerCard
                    key={item.id}
                    worker={item}
                    selected={selectedWorkerId === item.id}
                    disabled={!item.assignable}
                    onPress={() => item.assignable && setSelectedWorkerId(item.id)}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {!loading && issue && !isIssueAssigned(issue) ? (
        <View
          style={[
            styles.footer,
            {
              paddingHorizontal: horizontalPadding,
              paddingBottom: insets.bottom + rs(12),
              paddingTop: rs(12),
            },
          ]}
        >
          <Pressable
            style={[
              styles.submitBtn,
              { paddingVertical: rs(15), borderRadius: rs(12) },
              (assignLoading || !selectedWorkerId) && styles.submitDisabled,
            ]}
            onPress={handleAssign}
            disabled={assignLoading || !selectedWorkerId}
          >
            <Text style={[styles.submitText, { fontSize: rs(13) }]}>
              {assignLoading ? 'ATANIYOR...' : 'ATA VE GÖNDER'}
            </Text>
            <Ionicons name="send" size={rs(16)} color={colors.surface} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 28,
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontWeight: '800',
    color: colors.primary,
  },
  loader: { marginTop: 40 },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    marginBottom: 10,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 16,
  },
  summaryHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  summaryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  summaryLabel: {
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  smCode: {
    fontWeight: '700',
    color: colors.textMuted,
  },
  summaryTitle: {
    fontWeight: '800',
    color: colors.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  locationText: {
    flex: 1,
    color: colors.textMuted,
    lineHeight: 18,
  },
  assignedBanner: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  assignedBannerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  assignedBannerName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginTop: 4,
  },
  sectionLabel: {
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  filterRow: {
    gap: 8,
    marginTop: 10,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontWeight: '700',
    color: colors.textMuted,
  },
  filterChipTextActive: {
    color: colors.surface,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
  },
  emptyWorkers: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 16,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
  },
  submitDisabled: { opacity: 0.65 },
  submitText: {
    color: colors.surface,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
