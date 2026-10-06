import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SuperAdminMobileHeader from '../../components/superadmin/SuperAdminMobileHeader';
import BrandLogo from '../../components/common/BrandLogo';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { usePortalIdentity } from '../../context/PortalIdentityContext';
import * as superAdminService from '../../services/superAdminService';
import { useResponsive } from '../../utils/responsive';

const SYNC_SECONDS = [1, 5, 10, 15, 20, 30];
const DB_OPTIONS = [
  { value: 'automatic', label: 'Otomatik' },
  { value: 'manual', label: 'Manuel' },
];
const LOAD_OPTIONS = [
  { value: 'round-robin', label: 'Round Robin' },
  { value: 'least-connections', label: 'Least Connections' },
  { value: 'ip-hash', label: 'IP Hash' },
];
const THEME_PRESETS = [
  ['#1e3a8a', '#2563eb', '#0f172a'],
  ['#1d4ed8', '#3b82f6', '#172554'],
  ['#0f1f38', '#1e40af', '#334155'],
];

function CycleSelect({ label, value, options, onChange, rs }) {
  const current = options.find((item) => item.value === value)?.label || options[0].label;
  return (
    <View style={[styles.clusterRow, { paddingVertical: rs(10) }]}>
      <Text style={[styles.clusterLabel, { fontSize: rs(12) }]}>{label}</Text>
      <Pressable
        style={[styles.selectPill, { paddingHorizontal: rs(10), paddingVertical: rs(6) }]}
        onPress={() => {
          const index = options.findIndex((item) => item.value === value);
          onChange(options[(index + 1) % options.length].value);
        }}
      >
        <Text style={[styles.selectPillText, { fontSize: rs(11) }]}>{current}</Text>
        <Ionicons name="chevron-down" size={rs(12)} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

function SyncSecondsSlider({ value, onChange, rs }) {
  const index = Math.max(0, SYNC_SECONDS.indexOf(value));
  return (
    <View style={styles.fieldBlock}>
      <View style={styles.fieldTop}>
        <Text style={[styles.fieldLabel, { fontSize: rs(10) }]}>VERİ SENKRONİZASYON ARALIĞI</Text>
        <Text style={[styles.valuePill, { fontSize: rs(12) }]}>{value}sn</Text>
      </View>
      <View style={[styles.sliderTrack, { height: rs(6), marginTop: rs(10) }]}>
        <View style={[styles.sliderFill, { width: `${(index / (SYNC_SECONDS.length - 1)) * 100}%` }]} />
      </View>
      <View style={styles.sliderSteps}>
        {SYNC_SECONDS.map((step) => (
          <Pressable key={step} hitSlop={8} onPress={() => onChange(step)}>
            <View style={[styles.sliderDot, step === value && styles.sliderDotActive]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function SuperAdminSettingsScreen() {
  const { user, logout } = useAuth();
  const { refreshPortalIdentity } = usePortalIdentity();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();

  const [syncInterval, setSyncInterval] = useState(5);
  const [latencyThreshold, setLatencyThreshold] = useState('150');
  const [loadBalancing, setLoadBalancing] = useState('round-robin');
  const [dbOptimizationMode, setDbOptimizationMode] = useState('automatic');
  const [clusterHealth, setClusterHealth] = useState({ mainHubLabel: 'PASİF', mainHubStatus: 'offline' });
  const [appTitle, setAppTitle] = useState('SmartMesh Municipal Infrast');
  const [themeColors, setThemeColors] = useState(THEME_PRESETS[0]);
  const [logArchivePolicy, setLogArchivePolicy] = useState('KVKK/GDPR');
  const [sensitiveDataMasking, setSensitiveDataMasking] = useState(true);
  const [autoBackupTime, setAutoBackupTime] = useState('04:00');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [architecture, portal, operational] = await Promise.all([
        superAdminService.getArchitectureSettings(),
        superAdminService.getPortalSettings(),
        superAdminService.getOperationalSettings(),
      ]);
      setSyncInterval(architecture.settings.syncIntervalSeconds);
      setLatencyThreshold(String(architecture.settings.latencyThresholdMs));
      setLoadBalancing(architecture.settings.loadBalancingStrategy);
      setDbOptimizationMode(architecture.settings.dbOptimizationMode);
      setClusterHealth(architecture.clusterHealth);
      setAppTitle(portal.appTitle);
      setThemeColors(portal.themeColors);
      setLogArchivePolicy(operational.compliance?.logArchivePolicy || 'KVKK/GDPR');
      setSensitiveDataMasking(operational.compliance?.sensitiveDataMasking !== false);
      setAutoBackupTime(operational.compliance?.autoBackupTime || '04:00');
    } catch {
      setError('Ayarlar yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await Promise.all([
        superAdminService.saveArchitectureSettings({
          syncIntervalSeconds: syncInterval,
          latencyThresholdMs: Number(latencyThreshold) || 150,
          loadBalancingStrategy: loadBalancing,
          dbOptimizationMode,
        }),
        superAdminService.savePortalSettings({ appTitle, themeColors }),
        superAdminService.saveOperationalSettings({
          logArchivePolicy,
          sensitiveDataMasking,
          autoBackupTime,
        }),
      ]);
      await refreshPortalIdentity();
      setMessage('Tüm ayarlar kaydedildi.');
    } catch {
      setError('Ayarlar kaydedilirken bir hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const hubOffline = clusterHealth.mainHubStatus !== 'active';

  return (
    <View style={styles.container}>
      <SuperAdminMobileHeader userName={user?.name} />

      <View style={[styles.saveBar, { paddingHorizontal: horizontalPadding, paddingVertical: rs(10) }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.pageTitle, { fontSize: rs(isSmall ? 20 : 22) }]}>Süper Admin Ayarları</Text>
          <Text style={[styles.pageSub, { fontSize: rs(12) }]}>
            Altyapı genelinde yüksek seviyeli konfigürasyon merkezi.
          </Text>
        </View>
        <Pressable style={[styles.saveBtn, { paddingHorizontal: rs(12), paddingVertical: rs(8) }]} onPress={handleSave} disabled={saving || loading}>
          <Ionicons name="save-outline" size={rs(14)} color={colors.surface} />
          <Text style={[styles.saveBtnText, { fontSize: rs(10) }]}>{saving ? '...' : 'KAYDET'}</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: bottomScrollPadding + rs(80),
        }}
        showsVerticalScrollIndicator={false}
      >
        {message ? <Text style={styles.successText}>{message}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={[styles.card, { padding: rs(16), borderRadius: rs(12), marginTop: rs(12) }]}>
          <View style={styles.cardHead}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { fontSize: rs(16) }]}>Sistem Mimarisi ve Performans</Text>
              <Text style={[styles.cardSub, { fontSize: rs(12), marginTop: rs(4) }]}>
                Veri senkronizasyonu, gecikme eşiği ve küme sağlık izleme ayarları.
              </Text>
            </View>
            <Text style={[styles.refId, { fontSize: rs(9) }]}>REF_ID: SM-ARCH-001</Text>
          </View>

          <SyncSecondsSlider value={syncInterval} onChange={setSyncInterval} rs={rs} />

          <View style={[styles.fieldBlock, { marginTop: rs(16) }]}>
            <Text style={[styles.fieldLabel, { fontSize: rs(10) }]}>GECİKME EŞİĞİ</Text>
            <View style={[styles.latencyRow, { marginTop: rs(8) }]}>
              <TextInput
                style={[styles.latencyInput, { fontSize: rs(16), paddingVertical: rs(10), paddingHorizontal: rs(12) }]}
                keyboardType="number-pad"
                value={latencyThreshold}
                onChangeText={setLatencyThreshold}
              />
              <View style={[styles.unitBox, { paddingHorizontal: rs(14), paddingVertical: rs(10) }]}>
                <Text style={[styles.unitText, { fontSize: rs(13) }]}>ms</Text>
              </View>
            </View>
          </View>

          <View style={[styles.clusterBox, { marginTop: rs(16), padding: rs(12), borderRadius: rs(10) }]}>
            <Text style={[styles.clusterTitle, { fontSize: rs(13) }]}>Küme Sağlık İzleme</Text>
            <View style={[styles.clusterRow, { paddingVertical: rs(10) }]}>
              <Text style={[styles.clusterLabel, { fontSize: rs(12) }]}>Main Hub Cluster</Text>
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: hubOffline ? '#dc2626' : '#16a34a' }]} />
                <Text style={[styles.statusText, { fontSize: rs(11), color: hubOffline ? '#dc2626' : '#16a34a' }]}>
                  {clusterHealth.mainHubLabel || 'PASİF'}
                </Text>
              </View>
            </View>
            <CycleSelect
              label="Database Optimization"
              value={dbOptimizationMode}
              options={DB_OPTIONS}
              onChange={setDbOptimizationMode}
              rs={rs}
            />
            <CycleSelect
              label="Load Balancing Strategy"
              value={loadBalancing}
              options={LOAD_OPTIONS}
              onChange={setLoadBalancing}
              rs={rs}
            />
          </View>
        </View>

        <View style={{ marginTop: rs(12) }}>
          <View style={[styles.compactCard, { padding: rs(14), borderRadius: rs(12), flex: 1 }]}>
            <View style={[styles.cardIcon, styles.cardIconDoc]}>
              <Ionicons name="document-text-outline" size={rs(16)} color="#7c3aed" />
            </View>
            <Text style={[styles.compactTitle, { fontSize: rs(14) }]}>Veri Saklama ve Uyumluluk</Text>
            <View style={[styles.kvRow, { marginTop: rs(12) }]}>
              <Text style={[styles.kvLabel, { fontSize: rs(12) }]}>Log Arşivleme</Text>
              <View style={[styles.chip, { paddingHorizontal: rs(8), paddingVertical: rs(4) }]}>
                <Text style={[styles.chipText, { fontSize: rs(10) }]}>{logArchivePolicy}</Text>
              </View>
            </View>
            <View style={[styles.kvRow, { marginTop: rs(10) }]}>
              <Text style={[styles.kvLabel, { fontSize: rs(12) }]}>Hassas Veri Maskeleme</Text>
              {sensitiveDataMasking ? (
                <Ionicons name="checkmark-circle" size={rs(18)} color="#16a34a" />
              ) : (
                <Ionicons name="close-circle" size={rs(18)} color="#dc2626" />
              )}
            </View>
            <View style={[styles.kvRow, { marginTop: rs(10) }]}>
              <Text style={[styles.kvLabel, { fontSize: rs(12) }]}>Oto-Yedekleme</Text>
              <Text style={[styles.kvStrong, { fontSize: rs(12) }]}>Her {autoBackupTime} AM</Text>
            </View>
          </View>

          <View style={[styles.compactCard, { padding: rs(14), borderRadius: rs(12), flex: 1, marginTop: rs(12) }]}>
            <View style={[styles.cardIcon, styles.cardIconPalette]}>
              <Ionicons name="color-palette-outline" size={rs(16)} color="#0284c7" />
            </View>
            <Text style={[styles.compactTitle, { fontSize: rs(14) }]}>Portal Kimliği</Text>

            <Text style={[styles.fieldLabel, { fontSize: rs(10), marginTop: rs(12) }]}>GLOBAL LOGO</Text>
            <View style={[styles.logoRow, { marginTop: rs(8) }]}>
              <View style={[styles.logoPreview, { width: rs(44), height: rs(44), borderRadius: rs(8) }]}>
                <BrandLogo height={rs(32)} width={rs(40)} />
              </View>
              <Pressable onPress={() => Alert.alert('Logo', 'Logo yükleme web panelinden yapılır; mobilde otomatik senkronize edilir.')}>
                <Text style={[styles.linkBtn, { fontSize: rs(12) }]}>Görseli Değiştir</Text>
              </Pressable>
            </View>

            <Text style={[styles.fieldLabel, { fontSize: rs(10), marginTop: rs(14) }]}>UYGULAMA BAŞLIĞI</Text>
            <TextInput
              style={[styles.titleInput, { fontSize: rs(13), paddingVertical: rs(10), paddingHorizontal: rs(12), marginTop: rs(6) }]}
              value={appTitle}
              onChangeText={setAppTitle}
            />

            <Text style={[styles.fieldLabel, { fontSize: rs(10), marginTop: rs(14) }]}>DEPARTMAN TEMALARI</Text>
            <View style={[styles.swatchRow, { marginTop: rs(8), gap: rs(10) }]}>
              {themeColors.map((color, index) => (
                <Pressable
                  key={`theme-${index}`}
                  onPress={() => {
                    const preset = THEME_PRESETS[(THEME_PRESETS.findIndex((p) => p[0] === themeColors[0]) + 1) % THEME_PRESETS.length];
                    setThemeColors(preset);
                  }}
                >
                  <View style={[styles.swatch, { backgroundColor: color, width: rs(28), height: rs(28), borderRadius: rs(14) }]} />
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <Pressable
          style={[styles.logoutCard, { padding: rs(16), borderRadius: rs(12), marginTop: rs(16) }]}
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
  container: { flex: 1, backgroundColor: colors.background },
  saveBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  pageTitle: { fontWeight: '800', color: colors.primary },
  pageSub: { color: colors.textMuted, marginTop: 2 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  saveBtnText: { color: colors.surface, fontWeight: '800' },
  successText: { color: '#15803d', marginTop: 12, fontWeight: '600' },
  errorText: { color: colors.danger, marginTop: 12 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHead: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: { fontWeight: '800', color: colors.text },
  cardSub: { color: colors.textMuted, lineHeight: 18 },
  refId: { color: '#cbd5e1', fontWeight: '700' },
  fieldBlock: {},
  fieldTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldLabel: {
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  valuePill: {
    color: '#0284c7',
    fontWeight: '800',
  },
  sliderTrack: {
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#38bdf8',
  },
  sliderSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sliderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cbd5e1',
  },
  sliderDotActive: { backgroundColor: colors.primary },
  latencyRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  latencyInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    color: colors.text,
    fontWeight: '700',
  },
  unitBox: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
  },
  unitText: { color: colors.textMuted, fontWeight: '700' },
  clusterBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  clusterTitle: { fontWeight: '800', color: colors.text },
  clusterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  clusterLabel: { color: colors.textMuted, flex: 1 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontWeight: '800' },
  selectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
  },
  selectPillText: { color: colors.text, fontWeight: '600' },
  compactCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  cardIconDoc: { backgroundColor: '#ede9fe' },
  cardIconPalette: { backgroundColor: '#e0f2fe' },
  compactTitle: { fontWeight: '800', color: colors.text, marginTop: 4 },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kvLabel: { color: colors.textMuted, flex: 1 },
  kvStrong: { color: colors.text, fontWeight: '700' },
  chip: {
    backgroundColor: '#dbeafe',
    borderRadius: 999,
  },
  chipText: { color: '#1d4ed8', fontWeight: '800' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoPreview: {
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  linkBtn: { color: '#0284c7', fontWeight: '700' },
  titleInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    color: colors.text,
  },
  swatchRow: { flexDirection: 'row' },
  swatch: {
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  logoutText: { color: '#991b1b', fontWeight: '700' },
});
