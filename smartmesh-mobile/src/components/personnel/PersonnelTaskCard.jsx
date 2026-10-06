import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { getCategoryIconName } from '../../utils/personnelTaskHelpers';
import { useResponsive } from '../../utils/responsive';

const STATUS_STYLES = {
  assigned: { bg: '#ffedd5', text: '#c2410c' },
  progress: { bg: '#dbeafe', text: '#1d4ed8' },
  completed: { bg: '#dcfce7', text: '#15803d' },
};

const PRIORITY_STYLES = {
  high: { bg: '#fee2e2', text: '#b91c1c' },
  medium: { bg: '#dbeafe', text: '#1d4ed8' },
  low: { bg: '#f1f5f9', text: '#64748b' },
};

export default function PersonnelTaskCard({
  task,
  actionLoading,
  onInspect,
  onStartProgress,
  onComplete,
}) {
  const { rs } = useResponsive();
  const status = STATUS_STYLES[task.statusVariant] || STATUS_STYLES.assigned;
  const priority = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;
  const categoryIcon = getCategoryIconName(task.category);
  const busy = actionLoading === task.id;
  const [thumbFailed, setThumbFailed] = useState(false);

  return (
    <View style={[styles.card, { padding: rs(14), borderRadius: rs(12) }]}>
      {task.imageUrl && !thumbFailed ? (
        <Image
          source={{ uri: task.imageUrl }}
          style={[styles.thumbnail, { height: rs(120), borderRadius: rs(10), marginBottom: rs(12) }]}
          resizeMode="cover"
          onError={() => setThumbFailed(true)}
        />
      ) : null}
      <View style={styles.headRow}>
        <View style={styles.idRow}>
          <View style={[styles.dot, { backgroundColor: task.priorityDot }]} />
          <Text style={[styles.code, { fontSize: rs(13) }]}>{task.code}</Text>
        </View>
        <View style={[styles.priorityBadge, { backgroundColor: priority.bg }]}>
          <Text style={[styles.priorityText, { color: priority.text, fontSize: rs(9) }]}>
            {task.priorityLabel}
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>KATEGORİ</Text>
          <View style={styles.gridValueRow}>
            <Ionicons name={categoryIcon} size={rs(14)} color={colors.primary} />
            <Text style={styles.gridValue}>{task.category}</Text>
          </View>
        </View>
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>DURUM</Text>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text }]}>{task.statusLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.metaBlock}>
        <Text style={styles.gridLabel}>KONUM</Text>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={rs(14)} color={colors.textMuted} />
          <Text style={styles.metaText} numberOfLines={2}>
            {task.location}
          </Text>
        </View>
      </View>

      <View style={styles.metaBlock}>
        <Text style={styles.gridLabel}>ATANMA TARİHİ</Text>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={rs(14)} color={colors.textMuted} />
          <Text style={styles.metaText}>{task.assignedAt}</Text>
        </View>
      </View>

      {!task.isCompleted ? (
        <View style={styles.actions}>
          <Pressable style={[styles.primaryBtn, { paddingVertical: rs(11) }]} onPress={() => onInspect(task)}>
            <Text style={styles.primaryBtnText}>İncele</Text>
          </Pressable>
          {!task.isInProgress ? (
            <Pressable
              style={[styles.outlineBtn, { paddingVertical: rs(11) }]}
              onPress={() => onStartProgress(task)}
              disabled={busy}
            >
              <Text style={styles.outlineBtnText}>{busy ? '...' : 'İşleme Al'}</Text>
            </Pressable>
          ) : null}
          <Pressable
            style={[styles.successBtn, { paddingVertical: rs(12) }]}
            onPress={() => onComplete(task)}
            disabled={busy}
          >
            <Text style={styles.successBtnText}>Tamamlandı</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          style={[styles.completedInspectBtn, { paddingVertical: rs(12) }]}
          onPress={() => onInspect(task)}
        >
          <Text style={styles.completedInspectText}>İncele</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  thumbnail: {
    width: '100%',
    backgroundColor: '#e2e8f0',
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  idRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  code: { fontWeight: '800', color: colors.text },
  priorityBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  priorityText: { fontWeight: '800', letterSpacing: 0.2 },
  grid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  gridItem: { flex: 1 },
  gridLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  gridValueRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gridValue: { fontSize: 13, fontWeight: '700', color: colors.text },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  metaBlock: { marginBottom: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  metaText: { flex: 1, fontSize: 12, color: colors.textMuted, lineHeight: 17 },
  actions: { gap: 8, marginTop: 4 },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.surface, fontWeight: '800', fontSize: 13 },
  outlineBtn: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  outlineBtnText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  successBtn: {
    backgroundColor: '#16a34a',
    borderRadius: 10,
    alignItems: 'center',
  },
  successBtnText: { color: colors.surface, fontWeight: '800', fontSize: 13 },
  completedInspectBtn: {
    backgroundColor: '#94a3b8',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  completedInspectText: { color: colors.surface, fontWeight: '800', fontSize: 13 },
});
