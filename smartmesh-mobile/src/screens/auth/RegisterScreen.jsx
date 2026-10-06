import { useState } from 'react';
import {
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
import { ROLES } from '../../constants/roles';
import * as authService from '../../services/authService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { buildRegisterPayload, formatPhoneDisplay, validateRegisterForm } from '../../utils/registerValidation';

const TABS = [
  { key: ROLES.CITIZEN, label: 'VATANDAŞ KAYDI' },
  { key: ROLES.WORKER, label: 'SAHA GÖREVLİSİ' },
];

const INITIAL_FORM = {
  name: '',
  tcNo: '',
  phone: '',
  email: '',
  password: '',
  termsAccepted: false,
};

export default function RegisterScreen({ navigation, route }) {
  const initialTab = route.params?.initialTab === ROLES.WORKER ? ROLES.WORKER : ROLES.CITIZEN;
  const [activeTab, setActiveTab] = useState(initialTab);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isWorker = activeTab === ROLES.WORKER;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (message) setMessage('');
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setFieldErrors({});
    setMessage('');
  };

  const handleSubmit = async () => {
    const errors = validateRegisterForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setMessage('Lütfen formdaki hataları düzeltin.');
      return;
    }

    setSubmitting(true);
    setMessage('');
    try {
      const payload = buildRegisterPayload(form, activeTab);
      await authService.register(payload);
      const roleLabel = isWorker ? 'Saha personeli' : 'Vatandaş';
      setMessage(`${roleLabel} kaydı başarılı! Giriş sayfasına yönlendiriliyorsunuz...`);
      setTimeout(() => navigation.replace('Login'), 1500);
    } catch (err) {
      setMessage(getApiErrorMessage(err, 'Kayıt sırasında bir hata oluştu.'));
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (label, field, options = {}) => (
    <View style={styles.fieldBlock}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, fieldErrors[field] && styles.inputWrapError]}>
        {options.icon ? (
          <Ionicons name={options.icon} size={18} color={BRAND.subtext} style={styles.inputIcon} />
        ) : null}
        <TextInput
          style={styles.input}
          placeholder={options.placeholder}
          placeholderTextColor="#94a3b8"
          value={form[field]}
          onChangeText={(value) => {
            if (field === 'tcNo') {
              updateField(field, value.replace(/\D/g, '').slice(0, 11));
              return;
            }
            if (field === 'phone') {
              updateField(field, formatPhoneDisplay(value.replace(/[^\d\s]/g, '')));
              return;
            }
            updateField(field, value);
          }}
          autoCapitalize={options.autoCapitalize || 'none'}
          keyboardType={options.keyboardType}
          secureTextEntry={options.secureTextEntry}
        />
      </View>
      {fieldErrors[field] ? <Text style={styles.fieldError}>{fieldErrors[field]}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <AuthHero />

        <View style={styles.formSection}>
          <View style={styles.tabRow}>
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  style={[styles.tabBtn, active ? styles.tabBtnActive : styles.tabBtnInactive]}
                  onPress={() => switchTab(tab.key)}
                >
                  <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>{tab.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.formTitle}>Sisteme Kayıt Olun</Text>
          <Text style={styles.formSubtitle}>
            {isWorker
              ? 'Saha görevlisi hesabı için kimlik bilgilerinizi girin.'
              : 'Lütfen devam etmek için kimlik bilgilerinizi girin.'}
          </Text>

          {renderField('AD SOYAD', 'name', {
            icon: 'person-outline',
            placeholder: 'Adınız ve Soyadınız',
            autoCapitalize: 'words',
          })}
          {renderField('TC KİMLİK NUMARASI', 'tcNo', {
            icon: 'card-outline',
            placeholder: '11 Haneli TC Kimlik No',
            keyboardType: 'number-pad',
          })}
          {renderField('TELEFON NUMARASI', 'phone', {
            icon: 'call-outline',
            placeholder: '0 (5XX) XXX XX XX',
            keyboardType: 'phone-pad',
          })}
          {renderField('E-POSTA ADRESİ', 'email', {
            icon: 'mail-outline',
            placeholder: 'ornek@posta.com',
            keyboardType: 'email-address',
          })}
          {renderField('ŞİFRE', 'password', {
            icon: 'lock-closed-outline',
            placeholder: '********',
            secureTextEntry: true,
          })}

          <Pressable
            style={styles.termsRow}
            onPress={() => updateField('termsAccepted', !form.termsAccepted)}
          >
            <View style={[styles.checkbox, form.termsAccepted && styles.checkboxChecked]}>
              {form.termsAccepted ? <Ionicons name="checkmark" size={14} color={BRAND.white} /> : null}
            </View>
            <Text style={styles.termsText}>
              <Text>Kullanım Şartları&apos;nı ve </Text>
              <Text style={styles.termsLink}>Gizlilik Politikası&apos;nı</Text>
              <Text> okudum ve kabul ediyorum.</Text>
            </Text>
          </Pressable>
          {fieldErrors.termsAccepted ? (
            <Text style={styles.fieldError}>{fieldErrors.termsAccepted}</Text>
          ) : null}

          <Pressable
            style={[styles.primaryBtn, submitting && styles.primaryBtnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <Text style={styles.primaryBtnText}>{submitting ? 'KAYIT YAPILIYOR...' : 'KAYIT OL  →'}</Text>
          </Pressable>

          {message ? (
            <View
              style={[
                styles.messageBox,
                message.includes('başarılı') ? styles.messageSuccess : styles.messageError,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.includes('başarılı') ? styles.messageTextSuccess : styles.messageTextError,
                ]}
              >
                {message}
              </Text>
            </View>
          ) : null}

          <View style={styles.dividerBlock}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Zaten hesabınız var mı?</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable style={styles.outlineBtn} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.outlineBtnText}>GİRİŞ YAP</Text>
          </Pressable>

          <View style={styles.footerLinks}>
            <Text style={styles.footerLink}>YARDIM MERKEZİ</Text>
            <Text style={styles.footerDot}>•</Text>
            <Text style={styles.footerLink}>GİZLİLİK POLİTİKASI</Text>
            <Text style={styles.footerDot}>•</Text>
            <Text style={styles.footerLink}>İLETİŞİM</Text>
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
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    flex: 1,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 22,
  },
  tabBtn: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 11,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: BRAND.white,
    borderWidth: 1,
    borderColor: BRAND.border,
  },
  tabBtnInactive: {
    backgroundColor: BRAND.tabInactive,
  },
  tabBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: BRAND.subtext,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  tabBtnTextActive: {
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
    marginBottom: 20,
  },
  fieldBlock: {
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: BRAND.subtext,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BRAND.inputBg,
    borderWidth: 1,
    borderColor: BRAND.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 6,
  },
  inputWrapError: {
    borderColor: BRAND.danger,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
    color: BRAND.text,
  },
  fieldError: {
    color: BRAND.danger,
    fontSize: 12,
    marginBottom: 10,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    marginBottom: 18,
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    borderColor: BRAND.border,
    borderRadius: 4,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.white,
  },
  checkboxChecked: {
    backgroundColor: BRAND.navy,
    borderColor: BRAND.navy,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: '#475569',
  },
  termsLink: {
    color: BRAND.navy,
    fontWeight: '600',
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
  messageBox: {
    marginTop: 14,
    borderRadius: 8,
    padding: 10,
  },
  messageSuccess: {
    backgroundColor: '#dcfce7',
  },
  messageError: {
    backgroundColor: BRAND.dangerBg,
  },
  messageText: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  messageTextSuccess: {
    color: '#166534',
  },
  messageTextError: {
    color: BRAND.danger,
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
