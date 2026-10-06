import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';

const PILL_STYLES = {
  pending: { bg: '#fef9c3', color: '#a16207' },
  assigned: { bg: '#ffedd5', color: '#c2410c' },
  progress: { bg: '#dbeafe', color: '#1d4ed8' },
};

export default function TrackingCard({ item, onPressDetail }) {
  const pill = PILL_STYLES[item.statusVariant] || PILL_STYLES.pending;

  return (
    <View style={[styles.card, { borderLeftColor: item.borderColor }]}>
      <View style={styles.topRow}>
        <View style={styles.badges}>
          <View style={[styles.dot, { backgroundColor: item.dot }]} />
          <View style={styles.codePill}>
            <Text style={styles.codeText}>{item.code}</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: pill.bg }]}>
            <Text style={[styles.statusText, { color: pill.color }]}>{item.statusLabel}</Text>
          </View>
        </View>
        <Text style={styles.date}>{item.createdAt}</Text>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.category}>
        {item.category}
        {item.priorityLabel ? ` · ${item.priorityLabel} öncelik` : ''}
      </Text>

      <View style={styles.divider} />

      <View style={styles.locationRow}>
        <Ionicons name="location-outline" size={14} color={colors.textMuted} />
        <Text style={styles.location} numberOfLines={1}>
          {item.adressText}
        </Text>
      </View>

      <Pressable style={styles.detailBtn} onPress={onPressDetail}>
        <Text style={styles.detailText}>DETAYLARI GÖRÜNTÜLE →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 8,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  codePill: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  codeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1e3a8a',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  date: {
    fontSize: 10,
    color: colors.textMuted,
    maxWidth: 110,
    textAlign: 'right',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  category: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e3a8a',
    marginBottom: 10,
  },
  divider: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  location: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
  },
  detailBtn: {
    alignSelf: 'flex-end',
  },
  detailText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1e3a8a',
    letterSpacing: 0.3,
  },
});
