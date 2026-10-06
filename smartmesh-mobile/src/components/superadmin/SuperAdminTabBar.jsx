import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const TABS = [
  { name: 'SuperAdminHome', label: 'Anasayfa', icon: 'home-outline', iconActive: 'home' },
  { name: 'SuperAdminUsers', label: 'Kullanıcılar', icon: 'people-outline', iconActive: 'people' },
  { name: 'SuperAdminSystem', label: 'Sistem', icon: 'server-outline', iconActive: 'server' },
  { name: 'SuperAdminLogs', label: 'Loglar', icon: 'document-text-outline', iconActive: 'document-text' },
  { name: 'SuperAdminSettings', label: 'Ayarlar', icon: 'settings-outline', iconActive: 'settings' },
];

export default function SuperAdminTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { rs, isSmall } = useResponsive();
  const iconSize = rs(isSmall ? 20 : 22);
  const labelSize = rs(isSmall ? 9 : 10);

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((tab, index) => {
        const active = state.index === index;
        return (
          <Pressable
            key={tab.name}
            style={styles.tab}
            onPress={() => navigation.navigate(tab.name)}
          >
            {active ? <View style={styles.activeLine} /> : null}
            <Ionicons
              name={active ? tab.iconActive : tab.icon}
              size={iconSize}
              color={active ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.label,
                { fontSize: labelSize, lineHeight: labelSize + 3 },
                active && styles.labelActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
    position: 'relative',
  },
  activeLine: {
    position: 'absolute',
    top: 0,
    width: '60%',
    height: 2,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  label: {
    color: colors.textMuted,
    fontWeight: '600',
    textAlign: 'center',
  },
  labelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
