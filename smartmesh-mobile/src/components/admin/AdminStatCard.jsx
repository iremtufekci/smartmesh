import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const DOT_COLORS = {
  red: '#ef4444',
  yellow: '#eab308',
  green: '#22c55e',
};

export default function AdminStatCard({ id, label, value, dot, footer }) {
  const { rs, isSmall } = useResponsive();

  return (
    <View style={[styles.card, { padding: rs(isSmall ? 14 : 16), borderRadius: rs(12) }]}>
      <View style={styles.topRow}>
        <View style={[styles.dot, { backgroundColor: DOT_COLORS[dot] || DOT_COLORS.red }]} />
        <Text style={[styles.idText, { fontSize: rs(9) }]}>{id}</Text>
      </View>
      <View style={styles.divider} />
      <Text style={[styles.label, { fontSize: rs(9), marginTop: rs(10) }]}>{label}</Text>
      <Text style={[styles.value, { fontSize: rs(isSmall ? 28 : 32), marginTop: rs(4) }]}>
        {value}
      </Text>
      <Text style={[styles.footer, { fontSize: rs(11), marginTop: rs(6) }]}>{footer}</Text>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  idText: {
    color: colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  divider: {
    marginTop: 10,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
  },
  label: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  value: {
    fontWeight: '800',
    color: colors.text,
  },
  footer: {
    color: colors.textMuted,
  },
});
