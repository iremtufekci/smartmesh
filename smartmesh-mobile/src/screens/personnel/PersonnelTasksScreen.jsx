import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import CompleteTaskModal from '../../components/personnel/CompleteTaskModal';
import PersonnelMobileHeader from '../../components/personnel/PersonnelMobileHeader';
import PersonnelTaskCard from '../../components/personnel/PersonnelTaskCard';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as issueService from '../../services/issueService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import {
  isActivePersonnelTask,
  isCompletedPersonnelTask,
  mapIssueToPersonnelTask,
} from '../../utils/personnelTaskHelpers';
import { useResponsive } from '../../utils/responsive';

const PRIORITY_FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'high', label: 'Yüksek' },
  { id: 'medium', label: 'Orta' },
  { id: 'low', label: 'Düşük' },
];

export default function PersonnelTasksScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding } = useResponsive();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(null);
  const [completeTask, setCompleteTask] = useState(null);
  const [completeSaving, setCompleteSaving] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await issueService.getPersonnelTasks(user?.id);
      setTasks(data);
    } catch {
      setError('Görevler yüklenirken bir hata oluştu.');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const mappedTasks = useMemo(() => {
    let list = tasks.map(mapIssueToPersonnelTask);
    if (priorityFilter !== 'all') {
      list = list.filter((t) => t.priority === priorityFilter);
    }
    return list;
  }, [tasks, priorityFilter]);

  const activeTasks = useMemo(() => mappedTasks.filter((t) => isActivePersonnelTask(t.raw)), [mappedTasks]);
  const completedTasks = useMemo(
    () => mappedTasks.filter((t) => isCompletedPersonnelTask(t.raw)),
    [mappedTasks],
  );

  const priorityLabel =
    PRIORITY_FILTERS.find((f) => f.id === priorityFilter)?.label || 'Tümü';

  const openPriorityPicker = () => {
    Alert.alert(
      'Öncelik',
      'Filtre seçin',
      PRIORITY_FILTERS.map((f) => ({
        text: f.label,
        onPress: () => setPriorityFilter(f.id),
      })).concat([{ text: 'İptal', style: 'cancel' }]),
    );
  };

  const handleInspect = (task) => {
    navigation.navigate('PersonnelTaskDetail', { issueId: task.id });
  };

  const handleStartProgress = async (task) => {
    setActionLoading(task.id);
    try {
      await issueService.startPersonnelTask(task.id);
      await loadTasks();
    } catch {
      Alert.alert('Hata', 'Görev işleme alınamadı.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteSubmit = async (payload) => {
    if (!completeTask) return;
    setCompleteSaving(true);
    try {
      await issueService.completePersonnelTask(completeTask.id, payload);
      setCompleteTask(null);
      await loadTasks();
      Alert.alert('Başarılı', 'Görev tamamlandı ve veritabanına kaydedildi.');
    } catch (err) {
      Alert.alert('Hata', getApiErrorMessage(err, 'Görev tamamlanamadı.'));
    } finally {
      setCompleteSaving(false);
    }
  };

  const renderSection = (title, items, titleColor, emptyMessage) => (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={[styles.sectionTitle, { fontSize: rs(15), color: titleColor || colors.text }]}>
          {title}
        </Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{items.length} görev</Text>
        </View>
      </View>
      {items.length === 0 ? (
        <Text style={styles.emptySection}>{emptyMessage}</Text>
      ) : (
        items.map((task) => (
          <PersonnelTaskCard
            key={task.id}
            task={task}
            actionLoading={actionLoading}
            onInspect={handleInspect}
            onStartProgress={handleStartProgress}
            onComplete={setCompleteTask}
          />
        ))
      )}
    </View>
  );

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
        <Text style={[styles.title, { fontSize: rs(26) }]}>Görevler</Text>
        <Text style={[styles.subtitle, { fontSize: rs(13) }]}>
          SmartMesh Saha • Atanan Görevler
        </Text>

        <View style={styles.toolbar}>
          <Pressable style={styles.filterBtn} onPress={openPriorityPicker}>
            <Text style={styles.filterText}>Öncelik: {priorityLabel}</Text>
            <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
          </Pressable>
          <Pressable style={styles.refreshBtn} onPress={loadTasks}>
            <Ionicons name="refresh-outline" size={20} color={colors.primary} />
          </Pressable>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color={colors.primary} />
        ) : (
          <>
            {renderSection(
              'Atandı / İşlemde',
              activeTasks,
              colors.text,
              'Aktif görev bulunmuyor.',
            )}
            {renderSection(
              'Tamamlandı',
              completedTasks,
              '#15803d',
              'Tamamlanan görev yok.',
            )}
          </>
        )}

        <Text style={[styles.footerStats, { fontSize: rs(12) }]}>
          Toplam {mappedTasks.length} görev • {activeTasks.length} aktif •{' '}
          {completedTasks.length} tamamlandı
        </Text>
      </ScrollView>

      <CompleteTaskModal
        visible={Boolean(completeTask)}
        task={completeTask}
        saving={completeSaving}
        onClose={() => setCompleteTask(null)}
        onSubmit={handleCompleteSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  title: {
    fontWeight: '800',
    color: colors.text,
    marginTop: 16,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 14,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  filterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  filterText: { fontWeight: '600', color: colors.text, fontSize: 14 },
  refreshBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: { color: colors.danger, marginBottom: 10, fontSize: 13 },
  section: { marginBottom: 8 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontWeight: '800' },
  countBadge: {
    backgroundColor: '#f1f5f9',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countBadgeText: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  emptySection: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
    paddingVertical: 12,
  },
  footerStats: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: 8,
  },
});
