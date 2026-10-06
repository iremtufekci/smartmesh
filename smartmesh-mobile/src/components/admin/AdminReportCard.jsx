import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const URGENCY_STYLES = {
  critical: { bg: '#fee2e2', text: '#b91c1c', icon: 'warning' },
  medium: { bg: '#dbeafe', text: '#1d4ed8', icon: 'information-circle' },
  low: { bg: '#f1f5f9', text: '#64748b', icon: 'remove-circle-outline' },
};

const STATUS_STYLES = {
  pending: { bg: '#f1f5f9', text: '#475569' },
  assigned: { bg: '#fef3c7', text: '#b45309' },
  progress: { bg: '#dbeafe', text: '#1d4ed8' },
  resolved: { bg: '#dcfce7', text: '#15803d' },
};

export default function AdminReportCard({ report, onAssignPress }) {
  const { rs } = useResponsive();
  const urgency = URGENCY_STYLES[report.urgencyVariant] || URGENCY_STYLES.medium;
  const status = STATUS_STYLES[report.statusVariant] || STATUS_STYLES.pending;

  return (
    <View style={[styles.card, { padding: rs(16), borderRadius: rs(14) }]}>
      <View style={styles.topRow}>
        <View style={styles.idRow}>
          <View style={[styles.dot, { backgroundColor: report.dotColor }]} />
          <Text style={[styles.code, { fontSize: rs(12) }]}>{report.code}</Text>
        </View>
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: status.bg }]}>
            <Ionicons name="chatbubble-outline" size={rs(11)} color={status.text} />
            <Text style={[styles.badgeText, { color: status.text, fontSize: rs(9) }]}>
              {report.statusLabel}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: urgency.bg }]}>
            <Ionicons name={urgency.icon} size={rs(11)} color={urgency.text} />
            <Text style={[styles.badgeText, { color: urgency.text, fontSize: rs(9) }]}>
              {report.urgency}
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.title, { fontSize: rs(17), marginTop: rs(12) }]}>{report.title}</Text>

      <View style={[styles.metaRow, { marginTop: rs(8) }]}>
        <Ionicons name="location-outline" size={rs(14)} color={colors.textMuted} />
        <Text style={[styles.metaText, { fontSize: rs(12) }]} numberOfLines={2}>
          {report.location}
        </Text>
      </View>

      <View style={[styles.metaRow, { marginTop: rs(6) }]}>
        <Ionicons name="time-outline" size={rs(14)} color={colors.textMuted} />
        <Text style={[styles.metaText, { fontSize: rs(12) }]}>{report.reported}</Text>
      </View>

      {!report.isAssigned ? (
        <Pressable
          style={[styles.assignBtn, { marginTop: rs(14), paddingVertical: rs(13), borderRadius: rs(10) }]}
          onPress={() => onAssignPress(report)}
        >
          <Ionicons name="person-add-outline" size={rs(16)} color={colors.surface} />
          <Text style={[styles.assignText, { fontSize: rs(12) }]}>PERSONEL ATA</Text>
        </Pressable>
      ) : (
        <View style={[styles.assignedBox, { marginTop: rs(14) }]}>
          <Text style={styles.assignedLabel}>Personel Atandı</Text>
          <Text style={styles.assignedName}>{report.assignedWorkerName}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  code: {
    fontWeight: '700',
    color: colors.primary,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'flex-end',
    flex: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  title: {
    fontWeight: '800',
    color: colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  metaText: {
    flex: 1,
    color: colors.textMuted,
    lineHeight: 18,
  },
  assignBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
  },
  assignText: {
    color: colors.surface,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  assignedBox: {
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  assignedLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
    letterSpacing: 0.3,
  },
  assignedName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginTop: 4,
  },
});
