import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SuperAdminConfirmModal from '../../components/superadmin/SuperAdminConfirmModal';
import BrandLogo from '../../components/common/BrandLogo';
import HeaderProfileLogout from '../../components/common/HeaderProfileLogout';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as superAdminService from '../../services/superAdminService';
import {
  ROLE_LABELS,
  WORKER_STATUS_LABELS,
  formatAdminId,
  formatCitizenId,
  formatUserDateTime,
  formatWorkerId,
  getUserInitials,
  isUserOnline,
} from '../../utils/superAdminUserHelpers';
import { useResponsive } from '../../utils/responsive';

function InfoCard({ label, value, rs, highlight }) {
  return (
    <View style={[styles.infoCard, { padding: rs(14), borderRadius: rs(10) }]}>
      <Text style={[styles.infoLabel, { fontSize: rs(10) }]}>{label}</Text>
      <Text style={[styles.infoValue, { fontSize: rs(highlight ? 24 : 14) }, highlight && styles.infoHighlight]}>
        {value}
      </Text>
    </View>
  );
}

export default function SuperAdminUserDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { user: authUser } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding } = useResponsive();

  const userId = route.params?.userId;
  const userRole = route.params?.userRole;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [suspensionReason, setSuspensionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const data = await superAdminService.getManagedUserById(userId);
      setProfile(data);
    } catch {
      setError('Kullanıcı profili yüklenirken bir hata oluştu.');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const isAdmin = profile?.role === 'admin' || userRole === 'admin';
  const isWorker = profile?.role === 'worker' || userRole === 'worker';
  const isSuspended = profile?.accountStatus === 'suspended';
  const online = useMemo(
    () => (profile?.isOnline !== undefined ? profile.isOnline : isUserOnline(profile?.lastLoginAt)),
    [profile?.isOnline, profile?.lastLoginAt],
  );

  const idLabel = useMemo(() => {
    if (!profile) return '—';
    if (isAdmin) return formatAdminId(profile.id);
    if (isWorker) return formatWorkerId(profile.id);
    return formatCitizenId(profile.id);
  }, [profile, isAdmin, isWorker]);

  const profileTitle = isAdmin
    ? 'Admin Profili'
    : isWorker
      ? 'Saha Personeli Profili'
    : 'Vatandaş Profili';

  const handleSuspend = async () => {
    if (!profile || !suspensionReason.trim()) return;
    setActionLoading(true);
    setActionError('');
    setActionSuccess('');
    try {
      const response = await superAdminService.updateManagedAccountStatus(
        profile.id,
        'suspended',
        suspensionReason.trim(),
      );
      setProfile(response.user);
      setSuspensionReason('');
      setActionSuccess('Hesap askıya alındı.');
    } catch (err) {
      setActionError(err.message || 'Askıya alma işlemi başarısız.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsuspend = async () => {
    if (!profile) return;
    setActionLoading(true);
    setActionError('');
    setActionSuccess('');
    try {
      const response = await superAdminService.updateManagedAccountStatus(profile.id, 'active');
      setProfile(response.user);
      setActionSuccess('Hesap tekrar aktifleştirildi.');
    } catch (err) {
      setActionError(err.message || 'Askıdan kaldırma işlemi başarısız.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevoke = async () => {
    if (!profile) return;
    setActionLoading(true);
    setActionError('');
    try {
      await superAdminService.revokeAdmin(profile.id);
      setShowRevokeConfirm(false);
      navigation.goBack();
    } catch (err) {
      setActionError(err.message || 'Admin yetkisi kaldırılırken bir hata oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Profil yükleniyor...</Text>
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + rs(12), paddingHorizontal: horizontalPadding }]}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={rs(16)} color={colors.primary} />
          <Text style={[styles.backText, { fontSize: rs(13) }]}>Listeye Dön</Text>
        </Pressable>
        <Text style={styles.errorText}>{error || 'Kullanıcı bulunamadı.'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + rs(8),
            paddingBottom: rs(10),
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <View style={styles.left}>
          <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={rs(16)} color={colors.primary} />
            <Text style={[styles.backText, { fontSize: rs(13) }]}>Listeye Dön</Text>
          </Pressable>
          <BrandLogo height={rs(24)} width={rs(96)} />
        </View>
        <HeaderProfileLogout userName={authUser?.name || 'Super Admin'} avatarMode="single" />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: bottomScrollPadding + rs(24),
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.badge, { fontSize: rs(11), marginTop: rs(8) }]}>{idLabel}</Text>
        <Text style={[styles.title, { fontSize: rs(24) }]}>{profileTitle}</Text>
        <Text style={[styles.subtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
          {isAdmin
            ? 'Belediye admin hesabının detaylı bilgileri ve yetki yönetimi.'
            : 'Hesap bilgileri, durum ve askıya alma yönetimi.'}
        </Text>

        <View style={[styles.heroCard, { padding: rs(18), borderRadius: rs(14), marginTop: rs(16) }]}>
          <View style={[styles.avatar, { width: rs(64), height: rs(64), borderRadius: rs(12) }]}>
            <Text style={[styles.avatarText, { fontSize: rs(22) }]}>{getUserInitials(profile.name)}</Text>
          </View>
          <Text style={[styles.heroName, { fontSize: rs(20), marginTop: rs(12) }]}>{profile.name}</Text>
          <View style={styles.emailRow}>
            <Ionicons name="mail-outline" size={rs(14)} color={colors.textMuted} />
            <Text style={[styles.heroEmail, { fontSize: rs(13) }]}>{profile.email}</Text>
          </View>
          <View style={[styles.statusPill, isSuspended ? styles.statusSuspended : styles.statusActive]}>
            <View style={[styles.statusDot, { backgroundColor: isSuspended ? '#dc2626' : '#16a34a' }]} />
            <Text style={[styles.statusText, { fontSize: rs(10) }]}>
              {isAdmin ? 'BELEDİYE ADMİN' : isSuspended ? 'ASKIDA' : 'AKTİF'}
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          <InfoCard label="Rol" value={ROLE_LABELS[profile.role] || '—'} rs={rs} />
          <InfoCard label="Son Giriş" value={formatUserDateTime(profile.lastLoginAt)} rs={rs} />
          <InfoCard
            label="Online Durumu"
            value={online ? 'Çevrimiçi' : 'Çevrimdışı'}
            rs={rs}
          />
          <InfoCard label="Kayıt Tarihi" value={formatUserDateTime(profile.createdAt)} rs={rs} />
          {isWorker ? (
            <>
              <InfoCard
                label="Saha Durumu"
                value={WORKER_STATUS_LABELS[profile.workerStatus] || '—'}
                rs={rs}
              />
              <InfoCard label="Aktif Görev" value={String(profile.activeTasks ?? 0)} rs={rs} highlight />
            </>
          ) : null}
          {!isAdmin && !isWorker ? (
            <InfoCard label="Toplam Bildirim" value={String(profile.reportCount ?? 0)} rs={rs} />
          ) : null}
        </View>

        {isSuspended && profile.suspensionReason ? (
          <View style={[styles.suspensionBox, { padding: rs(14), borderRadius: rs(10), marginTop: rs(12) }]}>
            <Text style={[styles.suspensionLabel, { fontSize: rs(10) }]}>Kullanıcıya Gösterilen Askı Mesajı</Text>
            <Text style={[styles.suspensionText, { fontSize: rs(13), marginTop: rs(6) }]}>{profile.suspensionReason}</Text>
          </View>
        ) : null}

        <View style={[styles.actionCard, { padding: rs(16), borderRadius: rs(12), marginTop: rs(16) }]}>
          <View style={styles.actionHeader}>
            <Ionicons name="warning-outline" size={rs(16)} color="#b91c1c" />
            <Text style={[styles.actionTitle, { fontSize: rs(15) }]}>
              {isAdmin ? 'Yetki Yönetimi' : 'Hesap Yönetimi'}
            </Text>
          </View>

          {actionSuccess ? <Text style={styles.successText}>{actionSuccess}</Text> : null}
          {actionError ? <Text style={styles.errorText}>{actionError}</Text> : null}

          {isAdmin ? (
            <>
              <Text style={[styles.actionDesc, { fontSize: rs(13), lineHeight: rs(20), marginTop: rs(10) }]}>
                <Text style={styles.bold}>{profile.name}</Text> kullanıcısının admin yetkisini kaldırdığınızda
                vatandaş rolüne döner. Hesap askıya alınmaz; yalnızca admin paneline erişimi sona erer.
              </Text>
              <Pressable
                style={[styles.dangerBtn, { paddingVertical: rs(12), borderRadius: rs(8), marginTop: rs(14) }]}
                onPress={() => setShowRevokeConfirm(true)}
                disabled={actionLoading}
              >
                <Ionicons name="ban-outline" size={rs(16)} color="#fff" />
                <Text style={[styles.dangerBtnText, { fontSize: rs(13) }]}>Adminliği Kaldır</Text>
              </Pressable>
            </>
          ) : isSuspended ? (
            <>
              <Text style={[styles.actionDesc, { fontSize: rs(13), marginTop: rs(10) }]}>
                Bu hesap şu anda askıda. Kullanıcı giriş yapamaz.
              </Text>
              <Pressable
                style={[styles.primaryBtn, { paddingVertical: rs(12), borderRadius: rs(8), marginTop: rs(14) }]}
                onPress={handleUnsuspend}
                disabled={actionLoading}
              >
                <Text style={[styles.primaryBtnText, { fontSize: rs(13) }]}>
                  {actionLoading ? 'İşleniyor...' : 'Askıdan Kaldır'}
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={[styles.actionDesc, { fontSize: rs(13), lineHeight: rs(20), marginTop: rs(10) }]}>
                <Text style={styles.bold}>{profile.name}</Text> hesabını askıya aldığınızda giriş yapamaz.
                Aşağıdaki mesaj, giriş denemesinde kullanıcıya gösterilir.
              </Text>
              <Text style={[styles.fieldLabel, { fontSize: rs(10), marginTop: rs(14) }]}>
                Kullanıcıya Gösterilecek Mesaj
              </Text>
              <TextInput
                style={[styles.textarea, { minHeight: rs(110), padding: rs(12), borderRadius: rs(8), marginTop: rs(6) }]}
                multiline
                textAlignVertical="top"
                value={suspensionReason}
                onChangeText={setSuspensionReason}
                placeholder="Örn: Hesabınız inceleme nedeniyle geçici olarak askıya alınmıştır."
                placeholderTextColor="#94a3b8"
              />
              <Pressable
                style={[
                  styles.dangerBtn,
                  { paddingVertical: rs(12), borderRadius: rs(8), marginTop: rs(14) },
                  (!suspensionReason.trim() || actionLoading) && styles.btnDisabled,
                ]}
                onPress={handleSuspend}
                disabled={!suspensionReason.trim() || actionLoading}
              >
                <Ionicons name="ban-outline" size={rs(16)} color="#fff" />
                <Text style={[styles.dangerBtnText, { fontSize: rs(13) }]}>
                  {actionLoading ? 'Askıya Alınıyor...' : 'Askıya Al'}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>

      <SuperAdminConfirmModal
        visible={showRevokeConfirm}
        title="Admin Yetkisini Kaldır"
        userName={profile.name}
        message=" kullanıcısının belediye admin yetkisini kaldırmak istiyor musunuz?"
        note="Bu işlemden sonra kullanıcı vatandaş rolüne döner ve admin paneline erişemez. Hesap askıya alınmaz."
        confirmLabel="Adminliği Kaldır"
        confirmVariant="danger"
        loading={actionLoading}
        onCancel={() => !actionLoading && setShowRevokeConfirm(false)}
        onConfirm={handleRevoke}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { marginTop: 12, color: colors.textMuted },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1, minWidth: 0 },
  backText: { color: colors.primary, fontWeight: '700' },
  brand: { fontWeight: '800', color: colors.primary },
  badge: { color: colors.textMuted, fontWeight: '700' },
  title: { fontWeight: '800', color: colors.text, marginTop: 4 },
  subtitle: { color: colors.textMuted, marginTop: 4 },
  heroCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.surface, fontWeight: '800' },
  heroName: { fontWeight: '800', color: colors.text },
  emailRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  heroEmail: { color: colors.textMuted },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusActive: { backgroundColor: '#dcfce7' },
  statusSuspended: { backgroundColor: '#fee2e2' },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontWeight: '800', color: colors.text },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  infoCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  infoLabel: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: colors.text,
    fontWeight: '700',
    marginTop: 6,
  },
  infoHighlight: { color: colors.primary },
  suspensionBox: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fed7aa',
  },
  suspensionLabel: { color: '#9a3412', fontWeight: '700' },
  suspensionText: { color: '#7c2d12' },
  actionCard: {
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  actionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionTitle: { fontWeight: '800', color: colors.text },
  actionDesc: { color: colors.textMuted },
  bold: { fontWeight: '800', color: colors.text },
  fieldLabel: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  textarea: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    color: colors.text,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#b91c1c',
  },
  dangerBtnText: { color: '#fff', fontWeight: '800' },
  primaryBtn: {
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  primaryBtnText: { color: colors.surface, fontWeight: '800' },
  btnDisabled: { opacity: 0.5 },
  errorText: { color: colors.danger, marginTop: 8, fontSize: 13 },
  successText: { color: '#15803d', marginTop: 8, fontSize: 13, fontWeight: '600' },
});
