import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/issueHelpers';
import { useResponsive } from '../../utils/responsive';

export default function HeaderProfileLogout({
  userName = 'Kullanıcı',
  avatarMode = 'initials',
  avatarOutline = false,
}) {
  const { logout } = useAuth();
  const { rs } = useResponsive();

  const initials =
    avatarMode === 'single'
      ? userName.trim().charAt(0).toUpperCase() || 'U'
      : getInitials(userName);

  const handleLogout = () => {
    Alert.alert('Çıkış Yap', 'Oturumunuzu kapatmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={styles.row}>
      <Pressable
        hitSlop={8}
        onPress={handleLogout}
        style={[styles.logoutBtn, { width: rs(34), height: rs(34), borderRadius: rs(17) }]}
        accessibilityLabel="Çıkış yap"
      >
        <Ionicons name="log-out-outline" size={rs(20)} color={colors.danger} />
      </Pressable>

      <View
        style={[
          styles.avatar,
          { width: rs(34), height: rs(34), borderRadius: rs(17) },
          avatarOutline && styles.avatarOutline,
        ]}
      >
        {avatarMode === 'icon' ? (
          <Ionicons name="person-outline" size={rs(18)} color={colors.primary} />
        ) : (
          <Text style={[styles.avatarText, { fontSize: rs(12) }]}>{initials}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoutBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOutline: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  avatarText: {
    color: colors.surface,
    fontWeight: '700',
  },
});
