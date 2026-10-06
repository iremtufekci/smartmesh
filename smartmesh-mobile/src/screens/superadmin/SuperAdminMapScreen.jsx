import { StyleSheet, Text, View } from 'react-native';
import SuperAdminMobileHeader from '../../components/superadmin/SuperAdminMobileHeader';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminMapScreen() {
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding } = useResponsive();

  return (
    <View style={styles.container}>
      <SuperAdminMobileHeader userName={user?.name} />
      <View style={[styles.content, { paddingHorizontal: horizontalPadding, paddingBottom: bottomScrollPadding }]}>
        <Text style={[styles.title, { fontSize: rs(22) }]}>Harita</Text>
        <Text style={[styles.subtitle, { fontSize: rs(13) }]}>Altyapı haritası yakında eklenecek.</Text>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapText}>Canlı Harita</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingTop: 24 },
  title: { fontWeight: '800', color: colors.text },
  subtitle: { color: colors.textMuted, marginTop: 8, marginBottom: 16 },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 240,
  },
  mapText: { color: colors.textMuted, fontWeight: '600' },
});
