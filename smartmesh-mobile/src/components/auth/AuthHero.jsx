import { Image, StyleSheet, Text, View } from 'react-native';
import { AUTH_BRAND as BRAND } from '../../constants/authBrand';
import { usePortalIdentity } from '../../context/PortalIdentityContext';

const DEFAULT_LOGO = require('../../../assets/logo.png');

export default function AuthHero() {
  const { logoUri } = usePortalIdentity();

  return (
    <View style={styles.hero}>
      <View style={styles.versionBadge}>
        <Text style={styles.versionText}>V4.2.0-STABLE</Text>
      </View>

      <View style={styles.heroContent}>
        <View style={styles.logoPill}>
          <Image
            source={logoUri ? { uri: logoUri } : DEFAULT_LOGO}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.heroTitle}>Milli Altyapı Ağı</Text>
        <Text style={styles.heroSubtitle}>
          Şehrin dijital sinir sistemi. Vatandaşlar, personel ve yöneticiler için entegre altyapı yönetim
          platformu.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: BRAND.navy,
    paddingTop: 56,
    paddingBottom: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    minHeight: 340,
  },
  versionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 24,
  },
  versionText: {
    color: BRAND.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  logoPill: {
    backgroundColor: BRAND.white,
    borderRadius: 999,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginBottom: 28,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  logo: {
    width: 140,
    height: 48,
  },
  heroTitle: {
    color: BRAND.white,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  heroSubtitle: {
    color: BRAND.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 320,
  },
});
