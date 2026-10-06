import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const BAR_COLORS = {
  navy: '#0f1f38',
  blue: '#2563eb',
  lightBlue: '#60a5fa',
  red: '#ef4444',
};

const ICONS = {
  navy: 'people-outline',
  blue: 'checkmark-circle-outline',
  lightBlue: 'id-card-outline',
  red: 'briefcase-outline',
};

export default function AdminPersonnelMetricCard({ label, value, variant = 'navy', loading }) {
  const { rs } = useResponsive();

  return (
    <View style={[styles.card, { padding: rs(14), borderRadius: rs(12), minHeight: rs(92) }]}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { fontSize: rs(10) }]}>{label}</Text>
        <Ionicons name={ICONS[variant]} size={rs(16)} color={colors.textMuted} />
      </View>
      <Text style={[styles.value, { fontSize: rs(28), marginTop: rs(8) }]}>
        {loading ? '...' : value}
      </Text>
      <View style={[styles.bar, { backgroundColor: BAR_COLORS[variant], marginTop: rs(10) }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  value: {
    fontWeight: '800',
    color: colors.text,
  },
  bar: {
    height: 3,
    borderRadius: 2,
  },
});
