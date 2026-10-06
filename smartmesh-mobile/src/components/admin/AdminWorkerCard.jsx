import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const STATUS_COLORS = {
  busy: { dot: '#ef4444', text: '#b91c1c' },
  assigned: { dot: '#3b82f6', text: '#1d4ed8' },
  available: { dot: '#22c55e', text: '#15803d' },
};

export default function AdminWorkerCard({ worker, selected, onPress, disabled }) {
  const { rs } = useResponsive();
  const statusColor = STATUS_COLORS[worker.statusVariant] || STATUS_COLORS.available;

  return (
    <Pressable
      style={[
        styles.card,
        {
          padding: rs(14),
          borderRadius: rs(12),
          borderColor: selected ? colors.primary : '#e2e8f0',
          borderWidth: selected ? 2 : 1,
        },
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <View style={[styles.avatar, { width: rs(42), height: rs(42), borderRadius: rs(21) }]}>
        <Text style={[styles.initials, { fontSize: rs(14) }]}>{worker.initials}</Text>
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { fontSize: rs(14) }]}>{worker.name}</Text>
        <Text style={[styles.email, { fontSize: rs(12) }]} numberOfLines={1}>
          {worker.email}
        </Text>
      </View>

      <View style={styles.statusWrap}>
        <View style={[styles.statusDot, { backgroundColor: statusColor.dot }]} />
        <Text style={[styles.statusText, { color: statusColor.text, fontSize: rs(10) }]}>
          {worker.statusLabel}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginBottom: 10,
    gap: 12,
  },
  disabled: {
    opacity: 0.55,
  },
  avatar: {
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '800',
    color: colors.primary,
  },
  info: {
    flex: 1,
  },
  name: {
    fontWeight: '700',
    color: colors.text,
  },
  email: {
    color: colors.textMuted,
    marginTop: 2,
  },
  statusWrap: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
