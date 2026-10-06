import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';

const DOT_COLORS = {
  red: '#ef4444',
  blue: '#3b82f6',
  gray: '#64748b',
  green: '#22c55e',
};

const STATUS_STYLES = {
  orange: { bg: '#ffedd5', color: '#c2410c' },
  blue: { bg: '#dbeafe', color: '#1d4ed8' },
  gray: { bg: '#f1f5f9', color: '#475569' },
  green: { bg: '#dcfce7', color: '#15803d' },
};

export function QuickReportCard({ onPress }) {
  return (
    <Pressable style={styles.quickCard} onPress={onPress}>
      <View style={styles.plusCircle}>
        <Text style={styles.plusText}>+</Text>
      </View>
      <Text style={styles.quickTitle}>Hızlı Bildirim</Text>
      <Text style={styles.quickSubtitle}>Fotoğraf yükleyin ve konumu otomatik olarak paylaşın.</Text>
    </Pressable>
  );
}

export default function IssueCard({
  categoryLabel,
  dotColor = 'gray',
  code,
  title,
  location,
  status,
  statusVariant = 'blue',
  time,
  image,
  onPress,
}) {
  const statusStyle = STATUS_STYLES[statusVariant] || STATUS_STYLES.blue;

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <View style={[styles.dot, { backgroundColor: DOT_COLORS[dotColor] || DOT_COLORS.gray }]} />
          <Text style={styles.badgeText}>{categoryLabel}</Text>
        </View>
        <Text style={styles.code}>{code}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.location}>📍 {location}</Text>

      <View style={styles.footer}>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.color }]}>{status}</Text>
        </View>
        <Text style={styles.time}>{time}</Text>
      </View>

      {image ? (
        <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
  },
  code: {
    fontSize: 11,
    color: colors.textMuted,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontWeight: '600',
    overflow: 'hidden',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  location: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 14,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  time: {
    fontSize: 12,
    color: colors.muted,
  },
  image: {
    width: '100%',
    height: 140,
    borderRadius: 10,
    marginTop: 14,
  },
  quickCard: {
    backgroundColor: '#fafafa',
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  plusCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  plusText: {
    fontSize: 28,
    color: '#1e3a8a',
    fontWeight: '400',
    marginTop: -2,
  },
  quickTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  quickSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
