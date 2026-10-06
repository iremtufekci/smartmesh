import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useNotifications } from '../../context/NotificationContext';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

export default function NotificationBell({ iconColor = colors.text }) {
  const navigation = useNavigation();
  const { unreadCount } = useNotifications();
  const { rs } = useResponsive();

  return (
    <Pressable
      style={[styles.btn, { width: rs(36), height: rs(36) }]}
      hitSlop={8}
      onPress={() => navigation.navigate('Notifications')}
    >
      <Ionicons name="notifications-outline" size={rs(22)} color={iconColor} />
      {unreadCount > 0 ? (
        <View style={[styles.badge, { minWidth: rs(16), height: rs(16), borderRadius: rs(8) }]}>
          <Text style={[styles.badgeText, { fontSize: rs(10) }]}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '700',
  },
});
