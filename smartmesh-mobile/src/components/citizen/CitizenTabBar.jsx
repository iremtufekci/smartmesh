import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const TABS = [
  { name: 'CitizenHome', label: 'Anasayfa', icon: 'home-outline', iconActive: 'home' },
  { name: 'CitizenRequests', label: 'Taleplerim', icon: 'reader-outline', iconActive: 'reader' },
  {
    name: 'CitizenReport',
    label: 'Şikayet Bildirimi',
    icon: 'add-circle-outline',
    iconActive: 'add-circle',
  },
  {
    name: 'CitizenTracking',
    label: 'Şikayet Takip',
    icon: 'pulse-outline',
    iconActive: 'pulse',
  },
  { name: 'CitizenSettings', label: 'Ayarlar', icon: 'settings-outline', iconActive: 'settings' },
];

export default function CitizenTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { rs, isSmall, width } = useResponsive();
  const iconSize = rs(isSmall ? 18 : 20);
  const labelSize = rs(isSmall ? 7 : 8);
  const tabPadding = width < 360 ? 0 : 1;

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 6) }]}>
      {TABS.map((tab, index) => {
        const active = state.index === index;
        return (
          <Pressable
            key={tab.name}
            style={[styles.tab, { paddingHorizontal: tabPadding }]}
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
                { fontSize: labelSize, lineHeight: labelSize + 2 },
                active && styles.labelActive,
              ]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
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
    paddingTop: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 1,
    position: 'relative',
  },
  activeLine: {
    position: 'absolute',
    top: 0,
    width: '70%',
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
  },
});
