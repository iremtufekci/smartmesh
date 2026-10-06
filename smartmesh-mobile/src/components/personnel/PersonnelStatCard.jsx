import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const VARIANTS = {
  assigned: { border: '#0f1f38', id: 'ID-01' },
  completed: { border: '#22c55e', id: 'ID-02' },
  priority: { border: '#ef4444', id: 'ID-03' },
};

export default function PersonnelStatCard({
  label,
  value,
  variant = 'assigned',
  footer,
  footerTone = 'neutral',
  showProgress,
  progress = 0,
  loading,
}) {
  const { rs } = useResponsive();
  const style = VARIANTS[variant] || VARIANTS.assigned;

  return (
    <View
      style={[
        styles.card,
        {
          borderLeftColor: style.border,
          padding: rs(16),
          borderRadius: rs(12),
          marginBottom: rs(10),
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.label, { fontSize: rs(9) }]}>{label}</Text>
        <Text style={[styles.idTag, { fontSize: rs(9) }]}>{style.id}</Text>
      </View>
      <Text style={[styles.value, { fontSize: rs(32), marginTop: rs(6) }]}>
        {loading ? '—' : value}
      </Text>
      {showProgress ? (
        <View style={[styles.progressTrack, { marginTop: rs(10) }]}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      ) : footer ? (
        <Text
          style={[
            styles.footer,
            { fontSize: rs(11), marginTop: rs(8) },
            footerTone === 'down' && styles.footerDown,
            footerTone === 'up' && styles.footerUp,
          ]}
        >
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.4,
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
  footerDown: {
    color: '#ef4444',
    fontWeight: '600',
  },
  footerUp: {
    color: '#22c55e',
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#38bdf8',
    borderRadius: 2,
  },
});
