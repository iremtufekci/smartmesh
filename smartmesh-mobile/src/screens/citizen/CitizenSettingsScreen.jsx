import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CitizenMobileHeader from '../../components/citizen/CitizenMobileHeader';
import { USE_MOCK_API } from '../../config/devMode';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as authService from '../../services/authService';
import * as userService from '../../services/userService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { buildProfileForm, extractProfileUser } from '../../utils/profileFormHelpers';
import { useResponsive } from '../../utils/responsive';

const MOCK_PROFILE = {
  id: 2,
  name: 'İrem Tüfekçi',
  email: 'tufekcirem9@gmail.com',
  phone: '05533490218',
};

function CardIcon({ name, size, iconSize }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={iconSize} color="#1e3a8a" />
    </View>
  );
}

export default function CitizenSettingsScreen() {
  const { user, logout, updateUser } = useAuth();
  const insets = useSafeAreaInsets();
  const { rs, isSmall, horizontalPadding, bottomScrollPadding } = useResponsive();

  const [form, setForm] = useState(() =>
    USE_MOCK_API ? buildProfileForm(user || MOCK_PROFILE, { includePhone: true }) : buildProfileForm(user, { includePhone: true }),
  );
  const [loading, setLoading] = useState(() => !USE_MOCK_API && !user?.id);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [passwordModal, setPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { flex: 1, backgroundColor: '#eef4ff' },
        scrollContent: {
          paddingHorizontal: horizontalPadding,
          paddingTop: rs(12),
          paddingBottom: bottomScrollPadding + insets.bottom,
        },
        pageTitle: {
          fontSize: rs(isSmall ? 22 : 26),
          fontWeight: '800',
          color: '#1e3a8a',
          marginBottom: rs(6),
        },
        pageSubtitle: {
          fontSize: rs(13),
          color: colors.textMuted,
          lineHeight: rs(19),
          marginBottom: rs(14),
        },
        successText: {
          color: '#15803d',
          fontSize: rs(12),
          marginBottom: rs(8),
          fontWeight: '600',
        },
        errorText: {
          color: colors.danger,
          fontSize: rs(12),
          marginBottom: rs(8),
        },
        card: {
          backgroundColor: colors.surface,
          borderRadius: rs(14),
          borderWidth: 1,
          borderColor: '#e2e8f0',
          padding: rs(isSmall ? 14 : 18),
          marginBottom: rs(12),
          shadowColor: '#000',
          shadowOpacity: 0.04,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        },
        cardHead: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: rs(8),
          marginBottom: rs(14),
        },
        cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: rs(10), flexShrink: 1 },
        cardTitle: { fontSize: rs(15), fontWeight: '700', color: colors.text, flexShrink: 1 },
        cardRef: { fontSize: rs(10), color: colors.textMuted, fontWeight: '600', maxWidth: '40%' },
        fieldBlock: { marginBottom: rs(12) },
        fieldLabel: {
          fontSize: rs(9),
          fontWeight: '700',
          color: colors.textMuted,
          letterSpacing: 0.4,
          marginBottom: rs(5),
        },
        fieldInput: {
          backgroundColor: '#f8fafc',
          borderWidth: 1,
          borderColor: '#cbd5e1',
          borderRadius: rs(10),
          paddingHorizontal: rs(12),
          paddingVertical: rs(isSmall ? 10 : 12),
          fontSize: rs(14),
          color: colors.text,
          minHeight: rs(44),
        },
        cardActions: {
          flexDirection: 'row',
          justifyContent: 'flex-end',
          marginTop: rs(4),
        },
        primaryBtn: {
          backgroundColor: '#1e3a8a',
          borderRadius: rs(10),
          paddingVertical: rs(12),
          paddingHorizontal: rs(isSmall ? 16 : 20),
          alignItems: 'center',
          minHeight: rs(44),
          justifyContent: 'center',
        },
        primaryBtnFull: { alignSelf: 'stretch' },
        primaryBtnText: {
          color: colors.surface,
          fontWeight: '700',
          fontSize: rs(13),
        },
        btnDisabled: { opacity: 0.7 },
        securityTitle: {
          fontSize: rs(14),
          fontWeight: '700',
          color: colors.text,
          marginBottom: rs(5),
        },
        securityDesc: {
          fontSize: rs(12),
          color: colors.textMuted,
          lineHeight: rs(17),
          marginBottom: rs(12),
        },
        outlineBtn: {
          borderWidth: 1,
          borderColor: '#cbd5e1',
          borderRadius: rs(10),
          paddingVertical: rs(12),
          alignItems: 'center',
          backgroundColor: colors.surface,
          minHeight: rs(44),
          justifyContent: 'center',
        },
        outlineBtnFlex: { flex: 1 },
        outlineBtnText: {
          color: '#1e3a8a',
          fontWeight: '700',
          fontSize: rs(13),
        },
        dangerCard: {
          backgroundColor: '#fff1f2',
          borderRadius: rs(14),
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: '#fca5a5',
          padding: rs(isSmall ? 14 : 18),
          marginBottom: rs(12),
        },
        dangerTitle: {
          fontSize: rs(15),
          fontWeight: '700',
          color: colors.danger,
          marginBottom: rs(6),
        },
        dangerDesc: {
          fontSize: rs(12),
          color: '#9f1239',
          lineHeight: rs(17),
          marginBottom: rs(14),
        },
        dangerBtn: {
          backgroundColor: colors.danger,
          borderRadius: rs(10),
          paddingVertical: rs(13),
          alignItems: 'center',
          minHeight: rs(46),
          justifyContent: 'center',
        },
        dangerBtnText: {
          color: colors.surface,
          fontWeight: '800',
          fontSize: rs(isSmall ? 10 : 11),
          letterSpacing: 0.3,
          textAlign: 'center',
        },
        modalBackdrop: {
          flex: 1,
          backgroundColor: 'rgba(15,23,42,0.5)',
          justifyContent: 'center',
          paddingHorizontal: horizontalPadding,
        },
        modalSheet: {
          backgroundColor: colors.surface,
          borderRadius: rs(14),
          padding: rs(18),
          maxHeight: '85%',
        },
        modalTitle: {
          fontSize: rs(17),
          fontWeight: '700',
          color: colors.text,
          marginBottom: rs(14),
        },
        modalActions: {
          flexDirection: 'row',
          gap: rs(10),
          marginTop: rs(8),
        },
      }),
    [rs, isSmall, horizontalPadding, bottomScrollPadding, insets.bottom],
  );

  useEffect(() => {
    if (!user?.id) return;
    setForm((prev) => (prev.name || prev.email || prev.phone ? prev : buildProfileForm(user, { includePhone: true })));
    setLoading(false);
  }, [user?.id, user?.name, user?.email, user?.phone]);

  const loadProfile = useCallback(
    async ({ silent = false } = {}) => {
      if (USE_MOCK_API) {
        const source = user || MOCK_PROFILE;
        setForm(buildProfileForm(source, { includePhone: true }));
        setLoading(false);
        return;
      }

      if (!user?.id) {
        setLoading(false);
        return;
      }

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      if (!silent) {
        setError('');
      }

      try {
        const response = await authService.getProfile(user);
        const nextUser = extractProfileUser(response);
        setForm(buildProfileForm(nextUser, { includePhone: true }));
        if (nextUser?.id) {
          await updateUser(nextUser);
        }
      } catch (err) {
        if (!silent) {
          setError(getApiErrorMessage(err, 'Profil bilgileri yüklenemedi.'));
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user, updateUser],
  );

  useFocusEffect(
    useCallback(() => {
      if (user?.id) {
        setForm((prev) =>
          prev.name || prev.email || prev.phone ? prev : buildProfileForm(user, { includePhone: true }),
        );
      }
      loadProfile({ silent: Boolean(user?.id) });
    }, [loadProfile, user]),
  );

  const userRef = USE_MOCK_API
    ? `SM-USR-${String(MOCK_PROFILE.id).padStart(4, '0')}`
    : user?.id
      ? `SM-USR-${String(user.id).padStart(4, '0')}`
      : '—';

  const iconSize = rs(isSmall ? 32 : 36);
  const iconGlyph = rs(isSmall ? 16 : 18);

  const handleSaveProfile = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      setError('Ad soyad ve e-posta zorunludur.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      if (USE_MOCK_API) {
        await new Promise((r) => setTimeout(r, 600));
        const updated = {
          ...(user || MOCK_PROFILE),
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
        };
        await updateUser(updated);
        setMessage('Profil bilgileriniz kaydedildi.');
        return;
      }

      const response = await userService.updateMyProfile({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
      });

      const updatedUser = extractProfileUser(response);
      if (updatedUser) {
        setForm(buildProfileForm(updatedUser, { includePhone: true }));
        await updateUser(updatedUser);
      }
      setMessage(response.mesaj || 'Profil bilgileriniz kaydedildi.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Profil güncellenemedi.'));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!passwordForm.currentPassword.trim()) {
      setPasswordError('Mevcut şifrenizi girin.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Yeni şifreler eşleşmiyor.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }

    setPasswordSaving(true);
    setPasswordError('');

    try {
      if (USE_MOCK_API) {
        await new Promise((r) => setTimeout(r, 600));
      } else {
        await userService.changeMyPassword({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        });
      }

      setPasswordModal(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMessage('');
      setError('');
      Alert.alert('Başarılı', 'Şifreniz güncellendi.');
    } catch (err) {
      setPasswordError(getApiErrorMessage(err, 'Şifre güncellenemedi.'));
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeactivate = () => {
    Alert.alert(
      'Hesabı Devre Dışı Bırak',
      'Hesabınızı devre dışı bırakmak istediğinize emin misiniz? Bildirimler duracak ve oturumunuz kapatılacaktır.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Devre Dışı Bırak',
          style: 'destructive',
          onPress: async () => {
            setDeactivating(true);
            setError('');
            try {
              if (!USE_MOCK_API) {
                await userService.deactivateMyAccount();
              }
              await logout();
            } catch (err) {
              setError(getApiErrorMessage(err, 'Hesap devre dışı bırakılamadı.'));
              setDeactivating(false);
            }
          },
        },
      ],
    );
  };

  const renderField = (label, field, options = {}) => (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.fieldInput}
        value={form[field]}
        onChangeText={(value) => setForm((prev) => ({ ...prev, [field]: value }))}
        keyboardType={options.keyboardType}
        autoCapitalize={options.autoCapitalize || 'none'}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <CitizenMobileHeader userName={form.name || user?.name} variant="menu" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.pageTitle}>Hesap Ayarları</Text>
          <Text style={styles.pageSubtitle}>
            SmartMesh altyapı ağı için profil ve güvenlik tercihlerinizi yönetin.
          </Text>

          {message ? <Text style={styles.successText}>{message}</Text> : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {loading && !form.name && !form.email ? (
            <View style={[styles.card, { alignItems: 'center', paddingVertical: rs(32) }]}>
              <ActivityIndicator color={colors.primary} />
              <Text style={[styles.pageSubtitle, { marginTop: rs(10), marginBottom: 0 }]}>
                Ayarlar yükleniyor...
              </Text>
            </View>
          ) : (
          <>
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.cardTitleRow}>
                <CardIcon name="person-outline" size={iconSize} iconSize={iconGlyph} />
                <Text style={styles.cardTitle}>Profil Bilgileri</Text>
              </View>
              <Text style={styles.cardRef} numberOfLines={1}>
                {userRef}
              </Text>
            </View>

            {renderField('AD SOYAD', 'name', { autoCapitalize: 'words' })}
            {renderField('E-POSTA ADRESİ', 'email', { keyboardType: 'email-address' })}
            {renderField('TELEFON NUMARASI', 'phone', { keyboardType: 'phone-pad' })}

            <View style={styles.cardActions}>
              <Pressable
                style={[styles.primaryBtn, saving && styles.btnDisabled]}
                onPress={handleSaveProfile}
                disabled={saving}
              >
                <Text style={styles.primaryBtnText}>
                  {saving ? 'Kaydediliyor...' : 'Profili Kaydet'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.cardTitleRow}>
                <CardIcon name="shield-checkmark-outline" size={iconSize} iconSize={iconGlyph} />
                <Text style={styles.cardTitle}>Güvenlik</Text>
              </View>
              <Text style={styles.cardRef} numberOfLines={1}>
                SEC-PROT-AES256
              </Text>
            </View>

            <Text style={styles.securityTitle}>Şifre Değiştir</Text>
            <Text style={styles.securityDesc}>
              Hesap güvenliğiniz için şifrenizi düzenli olarak güncelleyin.
            </Text>
            <Pressable style={styles.outlineBtn} onPress={() => setPasswordModal(true)}>
              <Text style={styles.outlineBtnText}>Şifreyi Güncelle</Text>
            </Pressable>
          </View>

          <View style={styles.dangerCard}>
            <Text style={styles.dangerTitle}>Hesabı Devre Dışı Bırak</Text>
            <Text style={styles.dangerDesc}>
              Hesabınızı devre dışı bıraktığınızda tüm vatandaş bildirimleri ve uyarılar durdurulur.
              Verileriniz belediye gizlilik standartlarına göre arşivlenir.
            </Text>
            <Pressable style={styles.dangerBtn} onPress={handleDeactivate} disabled={deactivating}>
              <Text style={styles.dangerBtnText}>
                {deactivating ? 'İŞLENİYOR...' : 'HESABI DEVRE DIŞI BIRAK'}
              </Text>
            </Pressable>
          </View>
          </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={passwordModal} transparent animationType="fade">
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPasswordModal(false)} />
          <View style={styles.modalSheet}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>Şifreyi Güncelle</Text>

              <Text style={styles.fieldLabel}>MEVCUT ŞİFRE</Text>
              <TextInput
                style={[styles.fieldInput, { marginBottom: rs(10) }]}
                secureTextEntry
                value={passwordForm.currentPassword}
                onChangeText={(v) => setPasswordForm((p) => ({ ...p, currentPassword: v }))}
              />

              <Text style={styles.fieldLabel}>YENİ ŞİFRE</Text>
              <TextInput
                style={[styles.fieldInput, { marginBottom: rs(10) }]}
                secureTextEntry
                value={passwordForm.newPassword}
                onChangeText={(v) => setPasswordForm((p) => ({ ...p, newPassword: v }))}
              />

              <Text style={styles.fieldLabel}>YENİ ŞİFRE (TEKRAR)</Text>
              <TextInput
                style={[styles.fieldInput, { marginBottom: rs(10) }]}
                secureTextEntry
                value={passwordForm.confirmPassword}
                onChangeText={(v) => setPasswordForm((p) => ({ ...p, confirmPassword: v }))}
              />

              {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

              <View style={styles.modalActions}>
                <Pressable
                  style={[styles.outlineBtn, styles.outlineBtnFlex]}
                  onPress={() => setPasswordModal(false)}
                >
                  <Text style={styles.outlineBtnText}>İptal</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.primaryBtn,
                    styles.outlineBtnFlex,
                    passwordSaving && styles.btnDisabled,
                  ]}
                  onPress={handlePasswordSubmit}
                  disabled={passwordSaving}
                >
                  <Text style={styles.primaryBtnText}>
                    {passwordSaving ? 'Kaydediliyor...' : 'Kaydet'}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
