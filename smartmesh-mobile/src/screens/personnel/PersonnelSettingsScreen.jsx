import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PersonnelMobileHeader from '../../components/personnel/PersonnelMobileHeader';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/issueHelpers';
import { useResponsive } from '../../utils/responsive';

const WORKER_STATUS_LABELS = {
  available: 'MÜSAİT',
  busy: 'MEŞGUL',
  offline: 'ÇEVRİMDIŞI',
};

function formatSettingsDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function InfoField({ label, value, rs }) {
  return (
    <View style={styles.infoItem}>
      <Text style={[styles.infoLabel, { fontSize: rs(10) }]}>{label}</Text>
      <Text style={[styles.infoValue, { fontSize: rs(14) }]}>{value}</Text>
    </View>
  );
}

export default function PersonnelSettingsScreen() {
  const { user, logout } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding } = useResponsive();

  const profile = {
    name: user?.name || 'ahmet t',
    email: user?.email || 'tufekcirem90@gmail.com',
    phone: user?.phone || '05533490220',
    tcNo: user?.tcNo || '12345678905',
    accountStatus: user?.accountStatus || 'active',
    workerStatus: user?.workerStatus || 'available',
    publicId: user?.publicId || '4892A',
    createdAt: user?.createdAt || '2026-08-05T12:00:00.000Z',
  };

  const initials = getInitials(profile.name);
  const statusLabel = WORKER_STATUS_LABELS[profile.workerStatus] || 'MÜSAİT';

  return (
    <View style={styles.container}>
      <PersonnelMobileHeader variant="settings" userName={profile.name} />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingTop: rs(14),
          paddingBottom: bottomScrollPadding + rs(16),
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.breadcrumb, { fontSize: rs(12) }]}>Ayarlar / Saha Personeli</Text>

        <View style={[styles.profileCard, { borderRadius: rs(14), marginTop: rs(14) }]}>
          <View style={[styles.topBorder]} />

          <View style={styles.profileTop}>
            <View style={[styles.avatarSquare, { width: rs(72), height: rs(72), borderRadius: rs(10) }]}>
              <Text style={[styles.avatarText, { fontSize: rs(24) }]}>{initials}</Text>
            </View>

            <View style={styles.profileMeta}>
              <View style={styles.idRow}>
                <View style={styles.idDot} />
                <Text style={[styles.idText, { fontSize: rs(11) }]}>ID: {profile.publicId}</Text>
              </View>
              <Text style={[styles.name, { fontSize: rs(20) }]}>{profile.name}</Text>
              <Text style={[styles.role, { fontSize: rs(13) }]}>Saha Personeli</Text>
              <View style={styles.statusBadge}>
                <Text style={[styles.statusText, { fontSize: rs(10) }]}>{statusLabel}</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <InfoField label="E-POSTA ADRESİ" value={profile.email} rs={rs} />
          <InfoField label="TELEFON" value={profile.phone} rs={rs} />
          <InfoField label="T.C. KİMLİK NO" value={profile.tcNo} rs={rs} />
          <InfoField
            label="HESAP DURUMU"
            value={profile.accountStatus === 'active' ? 'Aktif' : 'Askıda'}
            rs={rs}
          />
          <InfoField label="KAYIT TARİHİ" value={formatSettingsDate(profile.createdAt)} rs={rs} />
        </View>

        <Pressable
          style={[styles.logoutCard, { padding: rs(16), borderRadius: rs(12), marginTop: rs(14) }]}
          onPress={logout}
        >
          <Ionicons name="log-out-outline" size={rs(20)} color="#991b1b" />
          <Text style={[styles.logoutText, { fontSize: rs(14) }]}>Oturumu Kapat</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef4ff' },
  breadcrumb: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#dbeafe',
    overflow: 'hidden',
    shadowColor: '#1e3a8a',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    padding: 18,
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#3b82f6',
  },
  profileTop: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 4,
    marginBottom: 14,
  },
  avatarSquare: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.surface,
    fontWeight: '800',
  },
  profileMeta: {
    flex: 1,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginBottom: 4,
  },
  idDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#22c55e',
  },
  idText: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  name: {
    fontWeight: '800',
    color: colors.text,
    textTransform: 'lowercase',
  },
  role: {
    color: colors.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#dcfce7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  statusText: {
    color: '#15803d',
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  divider: {
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  infoItem: {
    marginBottom: 14,
  },
  infoLabel: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  infoValue: {
    color: colors.text,
    fontWeight: '700',
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  logoutText: {
    color: '#991b1b',
    fontWeight: '800',
  },
});
