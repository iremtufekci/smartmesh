import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';

const STATUS_STYLES = {
  progress: { bg: '#dbeafe', color: '#1d4ed8' },
  completed: { bg: '#dcfce7', color: '#15803d' },
  cancelled: { bg: '#f1f5f9', color: '#64748b' },
};

export default function RequestCard({ request, onPressDetail }) {
  const statusStyle = STATUS_STYLES[request.statusVariant] || STATUS_STYLES.progress;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.color }]}>{request.status}</Text>
        </View>
        <Text style={styles.requestNo}>#{request.requestNo}</Text>
        <Text style={styles.date}>{request.date}</Text>
      </View>

      <Text style={styles.category}>{request.category}</Text>
      <Text style={styles.title}>{request.title}</Text>
      {request.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {request.description}
        </Text>
      ) : null}

      <Pressable style={styles.detailBtn} onPress={onPressDetail}>
        <Text style={styles.detailText}>DETAYLARI GÖRÜNTÜLE</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    padding: 16,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  requestNo: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    fontFamily: 'monospace',
  },
  date: {
    marginLeft: 'auto',
    fontSize: 12,
    color: colors.textMuted,
  },
  category: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
    marginBottom: 8,
  },
  detailBtn: {
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  detailText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1e3a8a',
    letterSpacing: 0.3,
  },
});
