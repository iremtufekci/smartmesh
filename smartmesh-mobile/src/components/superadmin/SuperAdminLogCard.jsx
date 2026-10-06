import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminLogCard({ moduleLabel, entityId, timestamp, levelLabel, levelStyle, message }) {
  const { rs } = useResponsive();

  return (
    <View style={[styles.card, { borderRadius: rs(12), marginBottom: rs(10) }]}>
      <View style={[styles.accent, { width: rs(4), borderTopLeftRadius: rs(12), borderBottomLeftRadius: rs(12) }]} />
      <View style={[styles.content, { padding: rs(14) }]}>
        <View style={styles.topRow}>
          <Text style={[styles.module, { fontSize: rs(10) }]}>MODÜL: {moduleLabel}</Text>
          <View style={[styles.entityBadge, { paddingHorizontal: rs(8), paddingVertical: rs(3) }]}>
            <Text style={[styles.entityText, { fontSize: rs(10) }]}>{entityId}</Text>
          </View>
        </View>
        <Text style={[styles.timestamp, { fontSize: rs(11), marginTop: rs(8) }]}>{timestamp}</Text>
        <View style={[styles.messageRow, { marginTop: rs(10), gap: rs(8) }]}>
          <View style={[styles.levelPill, { backgroundColor: levelStyle.bg, paddingHorizontal: rs(8), paddingVertical: rs(4) }]}>
            <Text style={[styles.levelText, { fontSize: rs(9), color: levelStyle.color }]}>{levelLabel}</Text>
          </View>
          <Text style={[styles.message, { fontSize: rs(13), lineHeight: rs(19), flex: 1 }]}>{message}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  accent: {
    backgroundColor: '#38bdf8',
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  module: {
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  entityBadge: {
    backgroundColor: '#f1f5f9',
    borderRadius: 999,
  },
  entityText: {
    color: colors.textMuted,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  timestamp: {
    color: colors.text,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  levelPill: {
    borderRadius: 999,
    marginTop: 2,
  },
  levelText: {
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  message: {
    color: colors.text,
    fontWeight: '600',
  },
});
