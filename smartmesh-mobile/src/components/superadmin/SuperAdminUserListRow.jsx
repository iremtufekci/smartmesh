import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminUserListRow({
  code,
  name,
  email,
  meta,
  showMeta,
  onProfile,
  onPrimaryAction,
  primaryLabel,
  primaryLoading,
  primaryDisabled,
}) {
  const { rs } = useResponsive();

  return (
    <View style={[styles.row, { paddingVertical: rs(12) }]}>
      <View style={styles.main}>
        <View style={styles.topLine}>
          <Text style={[styles.code, { fontSize: rs(11) }]}>{code}</Text>
          {showMeta ? <Text style={[styles.meta, { fontSize: rs(10) }]} numberOfLines={1}>{meta}</Text> : null}
        </View>
        <Text style={[styles.name, { fontSize: rs(14), marginTop: rs(4) }]}>{name}</Text>
        <Text style={[styles.email, { fontSize: rs(12), marginTop: rs(2) }]} numberOfLines={1}>
          {email}
        </Text>
      </View>

      <View style={styles.actions}>
        {onPrimaryAction ? (
          <Pressable
            style={[styles.primaryBtn, { paddingVertical: rs(7), paddingHorizontal: rs(8), borderRadius: rs(6) }]}
            onPress={onPrimaryAction}
            disabled={primaryDisabled || primaryLoading}
          >
            <Text style={[styles.primaryBtnText, { fontSize: rs(9) }]}>
              {primaryLoading ? '...' : primaryLabel}
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          style={[styles.profileBtn, { paddingVertical: rs(7), paddingHorizontal: rs(8), borderRadius: rs(6) }]}
          onPress={onProfile}
        >
          <Text style={[styles.profileBtnText, { fontSize: rs(9) }]}>Profili İncele</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  main: {
    flex: 1,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  code: {
    fontWeight: '800',
    color: colors.text,
    fontFamily: 'monospace',
  },
  meta: {
    color: colors.textMuted,
    flex: 1,
    textAlign: 'right',
  },
  name: {
    fontWeight: '700',
    color: colors.text,
  },
  email: {
    color: colors.textMuted,
  },
  actions: {
    gap: 6,
    maxWidth: 110,
  },
  primaryBtn: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  primaryBtnText: {
    color: colors.primary,
    fontWeight: '800',
    textAlign: 'center',
  },
  profileBtn: {
    backgroundColor: colors.primary,
  },
  profileBtnText: {
    color: colors.surface,
    fontWeight: '800',
    textAlign: 'center',
  },
});
