import { useEffect, useRef, useState } from 'react';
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
import AuthHero from '../../components/auth/AuthHero';
import { AUTH_BRAND as BRAND } from '../../constants/authBrand';
import { API_BASE_URL, getApiEnvironmentLabel } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants/roles';
import { USE_MOCK_API } from '../../config/devMode';
import * as healthService from '../../services/healthService';
import { getApiErrorMessage } from '../../utils/apiErrors';

const ROLE_SHORTCUTS = [
  { role: ROLES.SUPER_ADMIN, label: 'Süper Admin', icon: 'shield-checkmark-outline' },
  { role: ROLES.ADMIN, label: 'Admin', icon: 'briefcase-outline' },
  { role: ROLES.WORKER, label: 'Saha Personeli', icon: 'construct-outline' },
  { role: ROLES.CITIZEN, label: 'Vatandaş', icon: 'people-outline' },
];

export default function LoginScreen({ navigation }) {
  const { login, loginWithRole } = useAuth();
  const scrollRef = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [roleLoading, setRoleLoading] = useState(null);
  const [connectionState, setConnectionState] = useState('checking');
  const [connectionMessage, setConnectionMessage] = useState('');

  const verifyBackendConnection = async () => {
    if (USE_MOCK_API) {
      setConnectionState('mock');
      setConnectionMessage('Demo mod aktif — backend gerekmez.');
      return;
    }

    setConnectionState('checking');
    setConnectionMessage('Sunucu kontrol ediliyor...');
    try {
      const result = await healthService.checkBackendHealth();
      setConnectionState('ok');
      setConnectionMessage(`Sunucuya bağlandı (${result.latencyMs} ms)`);
    } catch (err) {
      setConnectionState('error');
      setConnectionMessage(getApiErrorMessage(err, 'Sunucuya bağlanılamadı'));
    }
  };

  useEffect(() => {
    verifyBackendConnection();
  }, []);

  const handleLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Giriş başarısız'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleLogin = async (role) => {
    setError('');
    setRoleLoading(role);
    try {
      await loginWithRole(role);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Giriş başarısız'));
    } finally {
      setRoleLoading(null);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <AuthHero />

        {/* Form alani */}
        <View style={styles.formSection}>
          {USE_MOCK_API ? (
            <View style={styles.mockBadge}>
              <Text style={styles.mockBadgeText}>DEMO MOD — Backend kapalı, örnek veriler</Text>
            </View>
          ) : (
            <View
              style={[
                styles.connectionBadge,
                connectionState === 'ok' && styles.connectionBadgeOk,
                connectionState === 'error' && styles.connectionBadgeError,
              ]}
            >
              {connectionState === 'checking' ? (
                <ActivityIndicator size="small" color={BRAND.navy} />
              ) : (
                <Ionicons
                  name={connectionState === 'ok' ? 'cloud-done-outline' : 'cloud-offline-outline'}
                  size={16}
                  color={connectionState === 'ok' ? '#166534' : '#b91c1c'}
                />
              )}
              <View style={styles.connectionTextWrap}>
                <Text style={styles.connectionTitle}>
                  {getApiEnvironmentLabel()} · {API_BASE_URL}
                </Text>
                <Text
                  style={[
                    styles.connectionMessage,
                    connectionState === 'ok' && styles.connectionMessageOk,
                    connectionState === 'error' && styles.connectionMessageError,
                  ]}
                >
                  {connectionMessage}
                </Text>
              </View>
              {connectionState === 'error' ? (
                <Pressable hitSlop={8} onPress={verifyBackendConnection}>
                  <Text style={styles.connectionRetry}>Tekrar dene</Text>
                </Pressable>
              ) : null}
            </View>
          )}
          <Text style={styles.formTitle}>Sisteme Giriş Yapın</Text>
          <Text style={styles.formSubtitle}>Lütfen devam etmek için kimlik bilgilerinizi girin.</Text>

          <Text style={styles.label}>E-POSTA ADRESI</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="person-outline" size={18} color={BRAND.subtext} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="ornek@akillisehir.com"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.labelRow}>
            <Text style={styles.label}>ŞİFRE</Text>
            <Pressable hitSlop={8}>
              <Text style={styles.forgotLink}>Şifremi Unuttum</Text>
            </Pressable>
          </View>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color={BRAND.subtext} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="********"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <Pressable style={styles.rememberRow} onPress={() => setRememberMe((v) => !v)}>
            <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
              {rememberMe ? <Ionicons name="checkmark" size={14} color={BRAND.white} /> : null}
            </View>
            <Text style={styles.rememberText}>Beni hatırla</Text>
          </Pressable>

          <Pressable
            style={[styles.primaryBtn, submitting && styles.primaryBtnDisabled]}
            onPress={handleLogin}
            disabled={submitting}
          >
            <Text style={styles.primaryBtnText}>{submitting ? 'GİRİŞ YAPILIYOR...' : 'GİRİŞ YAP  →'}</Text>
          </Pressable>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.dividerBlock}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Henüz bir hesabınız yok mu?</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            style={styles.outlineBtn}
            onPress={() => navigation.navigate('Register', { initialTab: ROLES.CITIZEN })}
          >
            <Text style={styles.outlineBtnText}>YENİ HESAP OLUŞTUR</Text>
          </Pressable>

          <View style={styles.roleSection}>
            <Text style={styles.roleSectionTitle}>Hızlı Giriş (Test)</Text>
            <Text style={styles.roleSectionHint}>Rol seçerek ilgili ana sayfaya geçin</Text>
            <View style={styles.roleGrid}>
              {ROLE_SHORTCUTS.map((item) => {
                const busy = roleLoading === item.role;
                const disabled = Boolean(roleLoading);
                return (
                  <Pressable
                    key={item.role}
                    style={[styles.roleBtn, disabled && !busy && styles.roleBtnDisabled, busy && styles.roleBtnBusy]}
                    onPress={() => handleRoleLogin(item.role)}
                    disabled={disabled}
                  >
                    <Ionicons name={item.icon} size={18} color={BRAND.navy} />
                    <Text style={styles.roleBtnText}>{busy ? 'Giriş yapılıyor...' : item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {error ? (
              <View style={styles.roleErrorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.footerLinks}>
            <Text style={styles.footerLink}>YARDIM MERKEZİ</Text>
            <Text style={styles.footerDot}>•</Text>
            <Text style={styles.footerLink}>GİZLİLİK POLİTİKASI</Text>
            <Text style={styles.footerDot}>•</Text>
            <Text style={styles.footerLink}>KULLANIM ŞARTLARI</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: BRAND.pageBg },
  scrollContent: { flexGrow: 1 },
  formSection: {
    backgroundColor: BRAND.white,
    marginTop: -8,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
    flex: 1,
  },
  mockBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#dcfce7',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
  },
  mockBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BRAND.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  connectionBadgeOk: {
    backgroundColor: '#ecfdf5',
    borderColor: '#bbf7d0',
  },
  connectionBadgeError: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  connectionTextWrap: {
    flex: 1,
    gap: 2,
  },
  connectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: BRAND.subtext,
  },
  connectionMessage: {
    fontSize: 12,
    color: BRAND.text,
  },
  connectionMessageOk: {
    color: '#166534',
    fontWeight: '600',
  },
  connectionMessageError: {
    color: '#b91c1c',
    fontWeight: '600',
  },
  connectionRetry: {
    fontSize: 11,
    fontWeight: '700',
    color: BRAND.navy,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: BRAND.text,
    marginBottom: 6,
  },
  formSubtitle: {
    fontSize: 14,
    color: BRAND.subtext,
    marginBottom: 24,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: BRAND.subtext,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  forgotLink: {
    fontSize: 12,
    color: BRAND.navy,
    fontWeight: '600',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BRAND.inputBg,
    borderWidth: 1,
    borderColor: BRAND.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
    color: BRAND.text,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    borderColor: BRAND.border,
    borderRadius: 4,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.white,
  },
  checkboxChecked: {
    backgroundColor: BRAND.navy,
    borderColor: BRAND.navy,
  },
  rememberText: {
    fontSize: 13,
    color: '#475569',
  },
  primaryBtn: {
    backgroundColor: BRAND.navy,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnDisabled: { opacity: 0.75 },
  primaryBtnText: {
    color: BRAND.white,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  errorBox: {
    marginTop: 14,
    backgroundColor: BRAND.dangerBg,
    borderRadius: 8,
    padding: 10,
  },
  errorText: {
    color: BRAND.danger,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  dividerBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 12,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: BRAND.border,
  },
  dividerText: {
    fontSize: 12,
    color: BRAND.subtext,
    flexShrink: 1,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: BRAND.border,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    backgroundColor: BRAND.white,
  },
  outlineBtnText: {
    color: BRAND.navy,
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.3,
  },
  roleSection: {
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: BRAND.border,
  },
  roleSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: BRAND.text,
    marginBottom: 4,
  },
  roleSectionHint: {
    fontSize: 12,
    color: BRAND.subtext,
    marginBottom: 14,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  roleBtn: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: BRAND.inputBg,
    borderWidth: 1,
    borderColor: BRAND.border,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  roleBtnDisabled: {
    opacity: 0.6,
  },
  roleBtnBusy: {
    opacity: 0.85,
    borderColor: BRAND.navy,
  },
  roleErrorBox: {
    marginTop: 12,
    backgroundColor: BRAND.dangerBg,
    borderRadius: 8,
    padding: 10,
  },
  roleBtnText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: BRAND.navy,
  },
  footerNote: {
    marginTop: 28,
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
  },
  footerLink: {
    fontSize: 10,
    fontWeight: '700',
    color: BRAND.subtext,
    letterSpacing: 0.3,
  },
  footerDot: {
    color: BRAND.muted,
    fontSize: 10,
  },
});
