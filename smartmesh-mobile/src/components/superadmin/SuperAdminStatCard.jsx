import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const ACCENT_COLORS = {
  red: '#ef4444',
  blue: '#3b82f6',
  navy: '#0f1f38',
};

export default function SuperAdminStatCard({
  id,
  label,
  value,
  sub,
  footer,
  footerTone,
  progress,
  showAvatars,
  accent = 'blue',
  loading = false,
}) {
  const { rs } = useResponsive();
  const borderColor = ACCENT_COLORS[accent] || ACCENT_COLORS.blue;

  return (
    <View style={[styles.card, loading && styles.cardLoading, { borderTopColor: borderColor, padding: rs(14), borderRadius: rs(12) }]}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { fontSize: rs(9) }]}>{label}</Text>
        <Text style={[styles.idTag, { fontSize: rs(9) }]}>{id}</Text>
      </View>
      <Text style={[styles.value, { fontSize: rs(30), marginTop: rs(8) }]}>{value}</Text>
      <Text style={[styles.sub, { fontSize: rs(12), marginTop: rs(4) }]}>{sub}</Text>

      {progress != null ? (
        <View style={[styles.progressTrack, { marginTop: rs(10) }]}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      ) : null}

      {showAvatars ? (
        <View style={[styles.avatars, { marginTop: rs(10) }]}>
          {['P', 'S', 'A'].map((letter) => (
            <View key={letter} style={styles.avatarChip}>
              <Text style={styles.avatarChipText}>{letter}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {footer ? (
        <Text
          style={[
            styles.footer,
            { fontSize: rs(11), marginTop: rs(8) },
            footerTone === 'danger' && styles.footerDanger,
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
    borderTopWidth: 3,
    marginBottom: 10,
  },
  cardLoading: {
    opacity: 0.72,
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
    flex: 1,
  },
  idTag: {
    color: '#cbd5e1',
    fontWeight: '700',
  },
  value: {
    fontWeight: '800',
    color: colors.text,
  },
  sub: {
    color: colors.textMuted,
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
  },
  avatars: {
    flexDirection: 'row',
    gap: 6,
  },
  avatarChip: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarChipText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
  },
  footer: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  footerDanger: {
    color: '#ef4444',
  },
});
