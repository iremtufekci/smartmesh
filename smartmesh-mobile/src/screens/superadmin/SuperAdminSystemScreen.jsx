import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/theme';
import { getApiErrorMessage } from '../../utils/apiErrors';
import * as superAdminService from '../../services/superAdminService';
import { useResponsive } from '../../utils/responsive';

const SYNC_SECONDS = [1, 5, 10, 15, 20, 30];
const SESSION_OPTIONS = [15, 30, 45, 60, 120];
const TRIGGER_ICONS = {
  Deprem: 'warning-outline',
  Sel: 'water-outline',
  Yangın: 'flame-outline',
};

const LOG_STATUS_STYLE = {
  SUCCESS: { bg: '#dcfce7', color: '#15803d' },
  WARNING: { bg: '#ffedd5', color: '#c2410c' },
  ERROR: { bg: '#fee2e2', color: '#b91c1c' },
};

function SectionHeader({ icon, title, rs }) {
  return (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={rs(18)} color={colors.primary} />
      <Text style={[styles.sectionTitle, { fontSize: rs(15) }]}>{title}</Text>
    </View>
  );
}

function SyncSlider({ value, onChange, rs }) {
  const index = Math.max(0, SYNC_SECONDS.indexOf(value));
  const safeIndex = index >= 0 ? index : 1;

  return (
    <View>
      <View style={styles.sliderTopRow}>
        <Text style={[styles.fieldLabel, { fontSize: rs(10) }]}>VERİ SENKRONİZASYON ARALIĞI</Text>
        <Text style={[styles.sysTag, { fontSize: rs(10) }]}>SYS-01</Text>
      </View>
      <View style={[styles.sliderTrack, { height: rs(6), marginTop: rs(10) }]}>
        <View style={[styles.sliderFill, { width: `${(safeIndex / (SYNC_SECONDS.length - 1)) * 100}%` }]} />
        <View
          style={[
            styles.sliderThumb,
            { left: `${(safeIndex / (SYNC_SECONDS.length - 1)) * 100}%`, width: rs(18), height: rs(18), borderRadius: rs(9), marginTop: -rs(6) },
          ]}
        />
      </View>
      <View style={styles.sliderSteps}>
        {SYNC_SECONDS.map((step) => (
          <Pressable key={step} hitSlop={8} onPress={() => onChange(step)}>
            <View style={[styles.sliderDot, step === value && styles.sliderDotActive]} />
          </Pressable>
        ))}
      </View>
      <Text style={[styles.sliderValue, { fontSize: rs(14), marginTop: rs(8) }]}>{value} sn</Text>
    </View>
  );
}

function NodeCard({ id, status, rs }) {
  const healthy = status === 'healthy';
  const warning = status === 'warning';
  const iconName = healthy ? 'checkmark-circle' : warning ? 'warning' : 'close-circle';
  const iconColor = healthy ? '#16a34a' : warning ? '#ea580c' : '#dc2626';

  return (
    <View style={[styles.nodeCard, { padding: rs(10), borderRadius: rs(8) }]}>
      <Ionicons name={iconName} size={rs(18)} color={iconColor} />
      <Text style={[styles.nodeId, { fontSize: rs(11), marginTop: rs(6) }]}>{id}</Text>
    </View>
  );
}

function LogRow({ log, rs }) {
  const pill = LOG_STATUS_STYLE[log.status] || LOG_STATUS_STYLE.SUCCESS;
  return (
    <View style={[styles.logRow, { paddingVertical: rs(10) }]}>
      <Text style={[styles.logTime, { fontSize: rs(10) }]}>{log.timestamp}</Text>
      <View style={styles.logMain}>
        <Text style={[styles.logActor, { fontSize: rs(11) }]}>{log.actor}</Text>
        <Text style={[styles.logAction, { fontSize: rs(12) }]} numberOfLines={1}>
          {log.action}
        </Text>
      </View>
      <View style={[styles.logPill, { backgroundColor: pill.bg, paddingHorizontal: rs(8), paddingVertical: rs(4) }]}>
        <Text style={[styles.logPillText, { fontSize: rs(9), color: pill.color }]}>{log.status}</Text>
      </View>
    </View>
  );
}

export default function SuperAdminSystemScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { rs, horizontalPadding, bottomScrollPadding } = useResponsive();

  const [settings, setSettings] = useState(null);
  const [overview, setOverview] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await superAdminService.getSystemSettings();
      setSettings(data.settings);
      setOverview(data.overview);
      setLogs(data.recentLogs || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Sistem ayarları yüklenemedi.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const sessionLabel = useMemo(() => {
    const minutes = settings?.sessionTimeoutMinutes ?? 30;
    return minutes >= 60 ? `${minutes / 60} Saat` : `${minutes} Dakika`;
  }, [settings?.sessionTimeoutMinutes]);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const cycleSessionTimeout = () => {
    const current = settings?.sessionTimeoutMinutes ?? 30;
    const idx = SESSION_OPTIONS.indexOf(current);
    const next = SESSION_OPTIONS[(idx + 1) % SESSION_OPTIONS.length];
    updateSetting('sessionTimeoutMinutes', next);
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    setMessage('');
    try {
      const response = await superAdminService.saveSystemSettings(settings);
      setSettings(response.settings);
      setMessage(response.mesaj || 'Sistem ayarları kaydedildi.');
      await loadSettings();
    } catch (err) {
      Alert.alert('Hata', getApiErrorMessage(err, 'Ayarlar kaydedilemedi.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.loadingText}>Sistem ayarları yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + rs(8),
            paddingBottom: rs(12),
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <View style={{ width: rs(52) }} />
        <Text style={[styles.headerTitle, { fontSize: rs(17) }]}>Sistem Ayarları</Text>
        <Pressable onPress={handleSave} disabled={saving} hitSlop={8}>
          <Text style={[styles.saveBtn, { fontSize: rs(13) }]}>{saving ? '...' : 'KAYDET'}</Text>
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

        {overview?.stats ? (
          <View style={[styles.overviewRow, { marginTop: rs(12), gap: rs(8) }]}>
            <View style={[styles.overviewCard, { padding: rs(12), borderRadius: rs(10), flex: 1 }]}>
              <Text style={[styles.overviewLabel, { fontSize: rs(9) }]}>SİSTEM SAĞLIĞI</Text>
              <Text style={[styles.overviewValue, { fontSize: rs(20) }]}>{overview.stats.systemHealth}%</Text>
              <Text style={[styles.overviewSub, { fontSize: rs(10) }]}>{overview.stats.systemHealthLabel}</Text>
            </View>
            <View style={[styles.overviewCard, { padding: rs(12), borderRadius: rs(10), flex: 1 }]}>
              <Text style={[styles.overviewLabel, { fontSize: rs(9) }]}>AKTİF DÜĞÜMLER</Text>
              <Text style={[styles.overviewValue, { fontSize: rs(20) }]}>
                {overview.stats.activeNodes}/{overview.stats.totalNodes}
              </Text>
              <Text style={[styles.overviewSub, { fontSize: rs(10) }]}>{overview.stats.uptimeLabel}</Text>
            </View>
          </View>
        ) : null}

        <SectionHeader icon="compass-outline" title="Sistem Mimarisi" rs={rs} />
        <View style={[styles.card, { padding: rs(16), borderRadius: rs(12), marginTop: rs(10) }]}>
          <SyncSlider
            value={settings.syncIntervalSeconds}
            onChange={(value) => updateSetting('syncIntervalSeconds', value)}
            rs={rs}
          />

          <View style={[styles.fieldBlock, { marginTop: rs(18) }]}>
            <Text style={[styles.fieldLabel, { fontSize: rs(10) }]}>GECİKME EŞİĞİ</Text>
            <View style={styles.latencyRow}>
              <TextInput
                style={[styles.latencyInput, { fontSize: rs(16), paddingVertical: rs(10), paddingHorizontal: rs(12) }]}
                keyboardType="number-pad"
                value={String(settings.latencyThresholdMs)}
                onChangeText={(text) => updateSetting('latencyThresholdMs', Number(text.replace(/\D/g, '')) || 0)}
              />
              <View style={[styles.unitBox, { paddingHorizontal: rs(14), paddingVertical: rs(10) }]}>
                <Text style={[styles.unitText, { fontSize: rs(13) }]}>ms</Text>
              </View>
            </View>
          </View>

          <View style={[styles.fieldBlock, { marginTop: rs(18) }]}>
            <Text style={[styles.fieldLabel, { fontSize: rs(10) }]}>CLUSTER SAĞLIĞI</Text>
            <View style={[styles.nodeRow, { marginTop: rs(10), gap: rs(8) }]}>
              {settings.clusterNodes.map((node) => (
                <NodeCard key={node.id} id={node.id} status={node.status} rs={rs} />
              ))}
            </View>
          </View>
        </View>

        <SectionHeader icon="shield-checkmark-outline" title="Güvenlik Protokolleri" rs={rs} />
        <View style={[styles.card, { padding: rs(16), borderRadius: rs(12), marginTop: rs(10) }]}>
          <View style={[styles.alertBox, { padding: rs(12), borderRadius: rs(10) }]}>
            <Ionicons name="shield-outline" size={rs(18)} color="#b91c1c" />
            <Text style={[styles.alertText, { fontSize: rs(12), lineHeight: rs(18) }]}>
              Son 24 saatte {settings.failedSuperAdminLogins24h} başarısız Super Admin giriş denemesi tespit edildi
            </Text>
          </View>

          <View style={[styles.toggleRow, { marginTop: rs(16) }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { fontSize: rs(13) }]}>MFA ZORUNLULUĞU</Text>
              <Text style={[styles.toggleSub, { fontSize: rs(11) }]}>Tüm yönetici hesapları için</Text>
            </View>
            <Switch
              value={settings.mfaRequired}
              onValueChange={(value) => updateSetting('mfaRequired', value)}
              trackColor={{ false: '#cbd5e1', true: '#93c5fd' }}
              thumbColor={settings.mfaRequired ? colors.primary : '#f8fafc'}
            />
          </View>

          <View style={[styles.fieldBlock, { marginTop: rs(16) }]}>
            <Text style={[styles.fieldLabel, { fontSize: rs(10) }]}>OTURUM ZAMAN AŞIMI</Text>
            <Pressable
              style={[styles.selectBox, { paddingVertical: rs(12), paddingHorizontal: rs(12), marginTop: rs(8) }]}
              onPress={cycleSessionTimeout}
            >
              <Text style={[styles.selectText, { fontSize: rs(14) }]}>{sessionLabel}</Text>
              <Ionicons name="chevron-down" size={rs(16)} color={colors.textMuted} />
            </Pressable>
          </View>
        </View>

        <SectionHeader icon="settings-outline" title="Operasyonel Parametreler" rs={rs} />
        <View style={[styles.card, { padding: rs(16), borderRadius: rs(12), marginTop: rs(10) }]}>
          <View style={styles.aiRow}>
            <View>
              <Text style={[styles.fieldLabel, { fontSize: rs(10) }]}>AI KATEGORİZASYON EŞİĞİ</Text>
              <Text style={[styles.aiValue, { fontSize: rs(28), marginTop: rs(6) }]}>
                {settings.aiThresholdPercent} %
              </Text>
            </View>
            <Pressable
              hitSlop={8}
              onPress={() =>
                updateSetting('aiThresholdPercent', settings.aiThresholdPercent >= 95 ? 70 : settings.aiThresholdPercent + 5)
              }
            >
              <Ionicons name="create-outline" size={rs(20)} color={colors.primary} />
            </Pressable>
          </View>

          <Text style={[styles.fieldLabel, { fontSize: rs(10), marginTop: rs(18) }]}>ACİL DURUM TETİKLEYİCİLERİ</Text>
          <View style={[styles.chipRow, { marginTop: rs(10), gap: rs(8) }]}>
            {settings.emergencyTriggers.map((trigger) => (
              <View key={trigger} style={[styles.chip, { paddingVertical: rs(8), paddingHorizontal: rs(12) }]}>
                <Ionicons name={TRIGGER_ICONS[trigger] || 'alert-circle-outline'} size={rs(14)} color={colors.primary} />
                <Text style={[styles.chipText, { fontSize: rs(12) }]}>{trigger}</Text>
              </View>
            ))}
            <Pressable style={[styles.addChip, { width: rs(36), height: rs(36), borderRadius: rs(18) }]}>
              <Ionicons name="add" size={rs(20)} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.logHeader, { marginTop: rs(20) }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="terminal-outline" size={rs(18)} color={colors.primary} />
            <Text style={[styles.sectionTitle, { fontSize: rs(15) }]}>Sistem Logları</Text>
          </View>
          <Pressable onPress={() => navigation.navigate('SuperAdminLogs')}>
            <Text style={[styles.seeAll, { fontSize: rs(11) }]}>TÜMÜNÜ GÖR</Text>
          </Pressable>
        </View>

        <View style={[styles.card, { padding: rs(14), borderRadius: rs(12), marginTop: rs(10) }]}>
          {logs.map((log) => (
            <LogRow key={log.id} log={log} rs={rs} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.textMuted },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: { fontWeight: '800', color: colors.primary },
  saveBtn: { color: colors.primary, fontWeight: '800' },
  successText: {
    color: '#15803d',
    fontWeight: '600',
    fontSize: 13,
    marginTop: 12,
    marginBottom: 4,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 12,
    marginBottom: 4,
  },
  overviewRow: { flexDirection: 'row' },
  overviewCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  overviewLabel: {
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  overviewValue: {
    color: colors.primary,
    fontWeight: '800',
    marginTop: 4,
  },
  overviewSub: { color: colors.textMuted, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
  },
  sectionTitle: { fontWeight: '800', color: colors.primary },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  fieldBlock: {},
  fieldLabel: {
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  sysTag: { color: '#cbd5e1', fontWeight: '700' },
  sliderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderTrack: {
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#38bdf8',
    borderRadius: 999,
  },
  sliderThumb: {
    position: 'absolute',
    top: '50%',
    backgroundColor: colors.primary,
    marginLeft: -9,
  },
  sliderSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 2,
  },
  sliderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cbd5e1',
  },
  sliderDotActive: {
    backgroundColor: colors.primary,
  },
  sliderValue: {
    color: '#0284c7',
    fontWeight: '800',
  },
  latencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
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
  nodeRow: { flexDirection: 'row' },
  nodeCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  nodeId: { fontWeight: '800', color: colors.text },
  alertBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  alertText: { flex: 1, color: '#991b1b', fontWeight: '600' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleTitle: { fontWeight: '700', color: colors.text },
  toggleSub: { color: colors.textMuted, marginTop: 2 },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
  },
  selectText: { color: colors.text, fontWeight: '600' },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiValue: { fontWeight: '800', color: colors.text },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 999,
  },
  chipText: { color: colors.primary, fontWeight: '700' },
  addChip: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: colors.surface,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seeAll: { color: '#0284c7', fontWeight: '800', letterSpacing: 0.3 },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  logTime: { color: colors.textMuted, width: 118, fontFamily: 'monospace' },
  logMain: { flex: 1 },
  logActor: { color: colors.textMuted, fontWeight: '700', fontFamily: 'monospace' },
  logAction: { color: colors.text, fontWeight: '600', marginTop: 2 },
  logPill: { borderRadius: 999 },
  logPillText: { fontWeight: '800', letterSpacing: 0.3 },
});
