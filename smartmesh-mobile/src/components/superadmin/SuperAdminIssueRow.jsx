import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const STATUS_STYLES = {
  assigned: { bg: '#fce7f3', color: '#db2777' },
  pending: { bg: '#e0f2fe', color: '#0284c7' },
  progress: { bg: '#fef3c7', color: '#d97706' },
  resolved: { bg: '#dcfce7', color: '#16a34a' },
};

export default function SuperAdminIssueRow({ code, category, status, statusVariant }) {
  const { rs } = useResponsive();
  const pill = STATUS_STYLES[statusVariant] || STATUS_STYLES.pending;

  return (
    <View style={[styles.row, { paddingVertical: rs(12) }]}>
      <Text style={[styles.code, { fontSize: rs(12), width: rs(56) }]}>{code}</Text>
      <Text style={[styles.category, { fontSize: rs(12), flex: 1 }]} numberOfLines={1}>
        {category}
      </Text>
      <View style={[styles.pill, { backgroundColor: pill.bg, paddingHorizontal: rs(8), paddingVertical: rs(4) }]}>
        <Text style={[styles.pillText, { fontSize: rs(9), color: pill.color }]}>{status}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    gap: 8,
  },
  code: {
    fontWeight: '700',
    color: colors.text,
    fontFamily: 'monospace',
  },
  category: {
    color: colors.textMuted,
  },
  pill: {
    borderRadius: 999,
  },
  pillText: {
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
