import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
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
import AdminMobileHeader from '../../components/admin/AdminMobileHeader';
import { USE_MOCK_API } from '../../config/devMode';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as authService from '../../services/authService';
import * as userService from '../../services/userService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { getInitials } from '../../utils/issueHelpers';
import { buildProfileForm, extractProfileUser } from '../../utils/profileFormHelpers';
import { useResponsive } from '../../utils/responsive';

const ROLE_LABELS = {
  admin: 'Belediye Yöneticisi',
  super_admin: 'Süper Yönetici',
  worker: 'Saha Personeli',
  citizen: 'Vatandaş',
};

function formatAdminSettingsDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ReadOnlyField({ label, value, icon, rs }) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={[styles.fieldLabel, { fontSize: rs(9) }]}>{label}</Text>
      <View style={[styles.readonlyInput, { paddingVertical: rs(12), paddingHorizontal: rs(12) }]}>
        {icon ? (
          <Ionicons name={icon} size={rs(14)} color={colors.primary} style={{ marginRight: 6 }} />
        ) : null}
        <Text style={[styles.readonlyText, { fontSize: rs(13) }]}>{value}</Text>
      </View>
    </View>
  );
}

export default function AdminSettingsScreen() {
  const { user, updateUser } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();

  const [profile, setProfile] = useState(() => user || null);
  const [form, setForm] = useState(() => buildProfileForm(user));
  const [loading, setLoading] = useState(() => !USE_MOCK_API && !user?.id);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const formDirtyRef = useRef(false);

  const applyProfile = useCallback((nextUser, { resetForm = true } = {}) => {
    if (!nextUser) return;
    setProfile(nextUser);
    if (resetForm && !formDirtyRef.current) {
      setForm(buildProfileForm(nextUser));
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    setProfile((prev) => prev || user);
    setForm((prev) => (prev.name || prev.email ? prev : buildProfileForm(user)));
    setLoading(false);
  }, [user?.id, user?.name, user?.email]);

  const loadProfile = useCallback(
    async ({ silent = false } = {}) => {
      if (USE_MOCK_API) {
        const source = user || { id: 4, name: 'Admin', email: 'admin@belediye.gov.tr', role: 'admin' };
        setProfile(source);
        setForm(buildProfileForm(source));
        setLoading(false);
        return;
      }

      if (!user?.id) {
        setProfile(null);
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
        applyProfile(nextUser);
        if (nextUser?.id) {
          await updateUser(nextUser);
        }
      } catch (err) {
        if (!silent) {
          setError(getApiErrorMessage(err, 'Profil bilgileri yüklenemedi.'));
          if (!profile && !user) {
            setProfile(null);
          }
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user, updateUser, profile, applyProfile],
  );

  useFocusEffect(
    useCallback(() => {
      if (user?.id) {
        setProfile((prev) => prev || user);
        setForm((prev) => (prev.name || prev.email ? prev : buildProfileForm(user)));
      }
      loadProfile({ silent: Boolean(user?.id) });
    }, [loadProfile, user]),
  );

  const displayProfile = profile || user;
  const initials = getInitials(form.name || displayProfile?.name || '');
  const userCode = displayProfile?.id ? `SM-${displayProfile.id}` : '—';

  const handleSave = async () => {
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
          ...(displayProfile || {}),
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
        };
        setProfile(updated);
        await updateUser(updated);
        setMessage('Profil bilgileriniz güncellendi.');
        return;
      }

      const response = await userService.updateMyProfile({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
      });

      const updatedUser = extractProfileUser(response);
      if (updatedUser) {
        formDirtyRef.current = false;
        applyProfile(updatedUser, { resetForm: true });
        await updateUser(updatedUser);
      }

      setMessage(response?.mesaj || 'Profil bilgileriniz güncellendi.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Profil güncellenirken bir hata oluştu.'));
    } finally {
      setSaving(false);
    }
  };

  const renderEditableField = (label, field, options = {}) => (
    <View style={styles.fieldBlock}>
      <Text style={[styles.fieldLabel, { fontSize: rs(9) }]}>{label}</Text>
      <TextInput
        style={[
          styles.fieldInput,
          { fontSize: rs(14), paddingVertical: rs(12), paddingHorizontal: rs(12) },
        ]}
        value={form[field]}
        onChangeText={(value) => {
          formDirtyRef.current = true;
          setForm((prev) => ({ ...prev, [field]: value }));
        }}
        keyboardType={options.keyboardType}
        autoCapitalize={options.autoCapitalize || 'none'}
        editable={!saving}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <AdminMobileHeader userName={form.name || displayProfile?.name} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: horizontalPadding,
            paddingTop: rs(16),
            paddingBottom: bottomScrollPadding + rs(24),
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.pageTitle, { fontSize: rs(isSmall ? 24 : 28) }]}>Hesap Ayarları</Text>
          <Text style={[styles.pageSubtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
            Giriş yaptığınız admin hesabının profil bilgilerini görüntüleyin ve güncelleyin.
          </Text>

          {message ? <Text style={styles.successText}>{message}</Text> : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={[styles.card, { padding: rs(18), borderRadius: rs(14) }]}>
            <View style={styles.cardHead}>
              <View style={styles.cardTitleRow}>
                <View style={styles.cardDot} />
                <Ionicons name="person-outline" size={rs(16)} color={colors.primary} />
                <Text style={[styles.cardTitle, { fontSize: rs(14) }]}>Profil & Hesap</Text>
              </View>
              <Text style={[styles.cardRef, { fontSize: rs(10) }]}>ID: {userCode}</Text>
            </View>
            <View style={styles.cardDivider} />

            {loading && !displayProfile ? (
              <ActivityIndicator style={styles.loader} color={colors.primary} />
            ) : displayProfile ? (
              <>
                <View style={styles.avatarRow}>
                  <View
                    style={[styles.avatar, { width: rs(72), height: rs(72), borderRadius: rs(36) }]}
                  >
                    <Text style={[styles.avatarText, { fontSize: rs(22) }]}>{initials}</Text>
                  </View>
                </View>

                {renderEditableField('AD SOYAD', 'name', { autoCapitalize: 'words' })}
                {renderEditableField('E-POSTA ADRESİ', 'email', { keyboardType: 'email-address' })}

                <ReadOnlyField label="KULLANICI ID" value={userCode} rs={rs} />
                <ReadOnlyField
                  label="ADMİN ROLÜ"
                  value={ROLE_LABELS[displayProfile.role] || displayProfile.role}
                  icon="shield-checkmark-outline"
                  rs={rs}
                />
                <ReadOnlyField
                  label="HESAP OLUŞTURMA"
                  value={formatAdminSettingsDate(displayProfile.createdAt)}
                  rs={rs}
                />
                <ReadOnlyField
                  label="SON GÜNCELLEME"
                  value={formatAdminSettingsDate(displayProfile.updatedAt)}
                  rs={rs}
                />

                <View style={styles.cardActions}>
                  <Pressable
                    style={[
                      styles.saveBtn,
                      saving && styles.btnDisabled,
                      { paddingVertical: rs(12), paddingHorizontal: rs(18), borderRadius: rs(10) },
                    ]}
                    onPress={handleSave}
                    disabled={saving || refreshing}
                  >
                    <Ionicons name="save-outline" size={rs(16)} color={colors.surface} />
                    <Text style={[styles.saveBtnText, { fontSize: rs(13) }]}>
                      {saving ? 'Kaydediliyor...' : 'Profili Kaydet'}
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <Text style={styles.emptyText}>Profil bilgisi bulunamadı.</Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef4ff' },
  pageTitle: {
    fontWeight: '800',
    color: '#1e3a8a',
    marginBottom: 8,
  },
  pageSubtitle: {
    color: colors.textMuted,
    marginBottom: 16,
  },
  successText: {
    color: '#15803d',
    fontSize: 13,
    marginBottom: 10,
    fontWeight: '600',
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    marginBottom: 10,
  },
  loader: {
    marginVertical: 24,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 14,
    marginVertical: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#dbeafe',
    shadowColor: '#1e3a8a',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  cardDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
  cardTitle: {
    fontWeight: '700',
    color: colors.text,
  },
  cardRef: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  cardDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    marginBottom: 16,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.surface,
    fontWeight: '800',
  },
  fieldBlock: { marginBottom: 14 },
  fieldLabel: {
    fontWeight: '800',
    color: '#1e3a8a',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  fieldInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    color: colors.text,
    minHeight: 44,
  },
  readonlyInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 10,
  },
  readonlyText: {
    color: colors.text,
    fontWeight: '600',
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 6,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
  },
  saveBtnText: {
    color: colors.surface,
    fontWeight: '700',
  },
  btnDisabled: { opacity: 0.7 },
});
