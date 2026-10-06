import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

export default function AdminFilterChip({ label, value, onPress }) {
  const { rs } = useResponsive();

  return (
    <Pressable
      style={[styles.chip, { paddingHorizontal: rs(14), paddingVertical: rs(10), borderRadius: rs(20) }]}
      onPress={onPress}
    >
      <Text style={[styles.label, { fontSize: rs(12) }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.value, { fontSize: rs(11) }]} numberOfLines={1}>
        {value}
      </Text>
      <Ionicons name="chevron-down" size={rs(14)} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  label: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  value: {
    flex: 1,
    color: colors.text,
    fontWeight: '700',
  },
});
