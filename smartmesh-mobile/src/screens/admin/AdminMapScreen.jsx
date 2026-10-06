import { StyleSheet, Text, View } from 'react-native';
import AdminMobileHeader from '../../components/admin/AdminMobileHeader';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';

export default function AdminMapScreen() {
  const { user } = useAuth();
  const { rs, horizontalPadding } = useResponsive();

  return (
    <View style={styles.container}>
      <AdminMobileHeader userName={user?.name} />
      <View style={[styles.content, { paddingHorizontal: horizontalPadding }]}>
        <Text style={[styles.title, { fontSize: rs(22) }]}>Harita</Text>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapText}>Harita görünümü yakında eklenecek.</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  content: { flex: 1, paddingTop: 24 },
  title: { fontWeight: '800', color: colors.text, marginBottom: 12 },
  mapPlaceholder: {
    flex: 1,
    maxHeight: 320,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  mapText: { color: colors.textMuted, textAlign: 'center' },
});
