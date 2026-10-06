import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminActivityLog({ message, levelLabel, timeAgo, ipAddress, dotColor }) {
  const { rs } = useResponsive();
  const meta = [levelLabel, timeAgo, ipAddress].filter(Boolean).join(' · ');

  return (
    <View style={[styles.item, { paddingVertical: rs(10) }]}>
      <View style={[styles.dot, { backgroundColor: dotColor, marginTop: rs(5) }]} />
      <View style={styles.content}>
        <Text style={[styles.message, { fontSize: rs(13), lineHeight: rs(19) }]}>{message}</Text>
        <Text style={[styles.meta, { fontSize: rs(10), marginTop: rs(4) }]}>{meta}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
  },
  message: {
    color: colors.text,
    fontWeight: '600',
  },
  meta: {
    color: colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
});
