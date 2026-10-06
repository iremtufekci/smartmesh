import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const ACCENT_COLORS = {
  blue: '#1d4ed8',
  green: '#16a34a',
  red: '#dc2626',
};

export default function SuperAdminUserStatCard({ id, label, value, footer, accent = 'blue' }) {
  const { rs } = useResponsive();
  const borderColor = ACCENT_COLORS[accent] || ACCENT_COLORS.blue;

  return (
    <View style={[styles.card, { borderTopColor: borderColor, padding: rs(14), borderRadius: rs(12) }]}>
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <View style={[styles.dot, { backgroundColor: borderColor }]} />
          <Text style={[styles.label, { fontSize: rs(9) }]}>{label}</Text>
        </View>
        <Text style={[styles.idTag, { fontSize: rs(9) }]}>{id}</Text>
      </View>
      <Text style={[styles.value, { fontSize: rs(28), marginTop: rs(8) }]}>{value}</Text>
      <Text style={[styles.footer, { fontSize: rs(11), marginTop: rs(6) }]}>{footer}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderTopWidth: 3,
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  idTag: {
    color: '#cbd5e1',
    fontWeight: '700',
  },
  value: {
    fontWeight: '800',
    color: colors.text,
  },
  footer: {
    color: colors.textMuted,
  },
});
