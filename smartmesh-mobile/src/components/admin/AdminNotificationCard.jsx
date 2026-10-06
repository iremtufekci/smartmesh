import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const STATUS_STYLES = {
  pending: { bg: '#fee2e2', text: '#b91c1c' },
  review: { bg: '#fef3c7', text: '#b45309' },
  resolved: { bg: '#dcfce7', text: '#15803d' },
};

export default function AdminNotificationCard({ id, subject, location, status, statusVariant, time }) {
  const { rs } = useResponsive();
  const badge = STATUS_STYLES[statusVariant] || STATUS_STYLES.pending;

  return (
    <View style={[styles.card, { padding: rs(14), borderRadius: rs(12) }]}>
      <View style={styles.topRow}>
        <Text style={[styles.idText, { fontSize: rs(12) }]}>{id}</Text>
        <Text style={[styles.timeText, { fontSize: rs(11) }]}>{time}</Text>
      </View>
      <Text style={[styles.subject, { fontSize: rs(14), marginTop: rs(6) }]} numberOfLines={1}>
        {subject}
      </Text>
      <Text style={[styles.location, { fontSize: rs(11), marginTop: rs(4) }]} numberOfLines={2}>
        {location}
      </Text>
      <View style={[styles.badge, { backgroundColor: badge.bg, marginTop: rs(10) }]}>
        <Text style={[styles.badgeText, { color: badge.text, fontSize: rs(10) }]}>{status}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  idText: {
    fontWeight: '700',
    color: colors.primary,
  },
  timeText: {
    color: colors.textMuted,
    fontWeight: '500',
  },
  subject: {
    fontWeight: '700',
    color: colors.text,
  },
  location: {
    color: colors.textMuted,
    lineHeight: 16,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
