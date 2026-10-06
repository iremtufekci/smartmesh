import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const STATUS_STYLES = {
  busy: { bg: '#fee2e2', text: '#b91c1c', dot: '#ef4444' },
  assigned: { bg: '#dbeafe', text: '#1d4ed8', dot: '#3b82f6' },
  available: { bg: '#dcfce7', text: '#15803d', dot: '#22c55e' },
};

export default function AdminPersonnelListItem({ worker, onProfilePress }) {
  const { rs } = useResponsive();
  const status = STATUS_STYLES[worker.statusVariant] || STATUS_STYLES.available;

  return (
    <View style={[styles.card, { padding: rs(14), borderRadius: rs(12) }]}>
      <View style={styles.mainRow}>
        <View style={[styles.avatar, { width: rs(44), height: rs(44), borderRadius: rs(22) }]}>
          <Text style={[styles.initials, { fontSize: rs(14) }]}>{worker.initials}</Text>
        </View>

        <View style={styles.info}>
          <Text style={[styles.name, { fontSize: rs(15) }]}>{worker.name}</Text>
          <Text style={[styles.email, { fontSize: rs(12) }]} numberOfLines={1}>
            {worker.email}
          </Text>
          <Text style={[styles.code, { fontSize: rs(11) }]}>{worker.code}</Text>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <View style={[styles.dot, { backgroundColor: status.dot }]} />
          <Text style={[styles.statusText, { color: status.text, fontSize: rs(9) }]}>
            {worker.statusLabel}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Text style={[styles.taskLabel, { fontSize: rs(11) }]}>Görev</Text>
        <Text style={[styles.taskValue, { fontSize: rs(12) }]}>{worker.taskSummary}</Text>
      </View>

      <Pressable style={styles.profileLink} onPress={() => onProfilePress(worker)} hitSlop={8}>
        <Text style={[styles.profileText, { fontSize: rs(12) }]}>Profili İncele</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.surface,
    fontWeight: '800',
  },
  info: {
    flex: 1,
  },
  name: {
    fontWeight: '800',
    color: colors.text,
  },
  email: {
    color: colors.textMuted,
    marginTop: 2,
  },
  code: {
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  taskLabel: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  taskValue: {
    color: colors.text,
    fontWeight: '700',
  },
  profileLink: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  profileText: {
    color: colors.primary,
    fontWeight: '700',
  },
});
