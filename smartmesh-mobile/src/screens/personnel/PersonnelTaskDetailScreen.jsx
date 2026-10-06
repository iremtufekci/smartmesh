import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppFooter from '../../components/common/AppFooter';
import HeaderProfileLogout from '../../components/common/HeaderProfileLogout';
import PersonnelRouteMap from '../../components/personnel/PersonnelRouteMap';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as issueService from '../../services/issueService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import {
  formatCoordinateText,
  formatPersonnelDetailDate,
  formatRouteDistance,
  getIssuePhotoUrl,
  getIssueResolutionPhotoUrl,
  getTaskCoordinates,
  PERSONNEL_STATUS_LABELS,
} from '../../utils/personnelTaskHelpers';
import { useResponsive } from '../../utils/responsive';

const PRIORITY_LABELS = { high: 'Yüksek', medium: 'Orta', low: 'Düşük' };

export default function PersonnelTaskDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { rs, horizontalPadding } = useResponsive();
  const issueId = route.params?.issueId;

  const [step, setStep] = useState(1);
  const [issue, setIssue] = useState(null);
  const [navigationData, setNavigationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [error, setError] = useState('');
  const [photoLoadFailed, setPhotoLoadFailed] = useState(false);
  const [resolutionPhotoLoadFailed, setResolutionPhotoLoadFailed] = useState(false);

  const loadIssue = useCallback(async () => {
    if (!issueId) return;
    setLoading(true);
    setError('');
    setPhotoLoadFailed(false);
    setResolutionPhotoLoadFailed(false);
    try {
      const data = await issueService.getIssueById(issueId);
      setIssue(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Görev detayı yüklenirken bir hata oluştu.'));
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const coords = useMemo(() => getTaskCoordinates(issue), [issue]);
  const statusInfo = PERSONNEL_STATUS_LABELS[issue?.status] || PERSONNEL_STATUS_LABELS.assigned;
  const photoUrl = useMemo(() => getIssuePhotoUrl(issue), [issue]);
  const resolutionPhotoUrl = useMemo(() => getIssueResolutionPhotoUrl(issue), [issue]);

  const getCurrentPosition = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      throw new Error('Konum izni verilmedi. Rota hesaplamak için konum izni gerekli.');
    }

    const current = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: current.coords.latitude,
      longitude: current.coords.longitude,
    };
  };

  const handleShowRoute = async () => {
    setRouteLoading(true);
    setRouteError('');
    try {
      const position = await getCurrentPosition();
      const data = await issueService.getTaskNavigation(issueId, position);
      setNavigationData(data);
      setStep(2);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Rota hesaplanırken bir hata oluştu.');
      setRouteError(message);
      Alert.alert('Rota', message);
    } finally {
      setRouteLoading(false);
    }
  };

  const handleOpenMaps = () => {
    if (!navigationData) return;
    const { worker, issue: target } = navigationData;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${worker.latitude},${worker.longitude}&destination=${target.latitude},${target.longitude}&travelmode=driving`;
    Linking.openURL(url);
  };

  const goBackToTasks = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !issue) {
    return (
      <View style={styles.loaderWrap}>
        <Text style={styles.errorText}>{error || 'Görev bulunamadı.'}</Text>
        <ToolbarButton
          rs={rs}
          icon="arrow-back-outline"
          label="Görevlere Dön"
          onPress={goBackToTasks}
          flex={false}
        />
      </View>
    );
  }

  if (step === 2 && navigationData) {
    const roadDistance =
      navigationData.route?.distanceMeters > 0
        ? navigationData.route.distanceMeters
        : navigationData.postgis?.distanceMeters;
    const routeSource = navigationData.route?.source;
    const engineLabel =
      routeSource === 'pgrouting'
        ? 'pgRouting (PostGIS + OSM)'
        : routeSource === 'postgis_straight'
          ? 'PostGIS kuş uçuşu (yedek)'
          : 'Hesaplanamadı';

    return (
      <View style={styles.container}>
        <DetailHeader
          insets={insets}
          rs={rs}
          horizontalPadding={horizontalPadding}
          userName={user?.name}
          onBack={() => setStep(1)}
          title="Görev Detayı"
        />

        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: horizontalPadding,
            paddingBottom: insets.bottom + rs(80),
          }}
        >
          <View style={[styles.stepBadge, { marginTop: rs(12) }]}>
            <Text style={styles.stepBadgeText}>Adım 2 / 2</Text>
          </View>
          <Text style={[styles.routeTitle, { fontSize: rs(24) }]}>Rota ve Mesafe</Text>
          <Text style={styles.routeSub}>
            SM-{issue.id} · {issue.adressText}
          </Text>

          <View style={[styles.routeActionsTop, { gap: rs(10), marginBottom: rs(16) }]}>
            <ToolbarButton
              rs={rs}
              icon="document-text-outline"
              label="Detaylar"
              onPress={() => setStep(1)}
            />
            <ToolbarButton
              rs={rs}
              icon="clipboard-outline"
              label="Görevler"
              onPress={goBackToTasks}
            />
          </View>

          <View style={styles.routeStats}>
            <View style={styles.routeStatCard}>
              <Text style={styles.routeStatLabel}>YOL MESAFESİ</Text>
              <Text style={styles.routeStatValue}>{formatRouteDistance(roadDistance)}</Text>
              <Text style={styles.routeStatHint}>
                ~{navigationData.route?.durationMinutes || 28} dk tahmini süre
              </Text>
            </View>
            <View style={styles.routeStatCard}>
              <Text style={styles.routeStatLabel}>POSTGIS KUŞ UÇUŞU</Text>
              <Text style={styles.routeStatValue}>
                {formatRouteDistance(navigationData.postgis?.distanceMeters)}
              </Text>
              <Text style={styles.routeStatHint}>ST_Distance (geography)</Text>
            </View>
            <View style={styles.routeStatCard}>
              <Text style={styles.routeStatLabel}>ROTA MOTORU</Text>
              <Text style={[styles.routeStatValue, { fontSize: rs(14) }]}>{engineLabel}</Text>
              <Text style={styles.routeStatHint}>
                {navigationData.pgRoutingOsmLoaded
                  ? 'OpenStreetMap yol verisi yüklü'
                  : 'OSM verisi henüz tam değil'}
              </Text>
            </View>
          </View>

          {navigationData.routeNote ? (
            <View style={styles.infoBanner}>
              <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
              <Text style={styles.infoBannerText}>{navigationData.routeNote}</Text>
            </View>
          ) : null}

          <PersonnelRouteMap
            worker={navigationData.worker}
            issue={navigationData.issue}
            routeGeometry={navigationData.route?.geometry}
            straightLineGeometry={navigationData.postgis?.straightLine}
            height={rs(240)}
          />

          <View style={styles.mapLegendStatic}>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: '#3b82f6' }]} />
              <Text style={styles.legendText}>Siz (Personel)</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
              <Text style={styles.legendText}>Arıza Noktası</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.legendLine]} />
              <Text style={styles.legendText}>
                {navigationData.route?.geometry ? 'Yol rotası' : 'Kuş uçuşu çizgisi'}
              </Text>
            </View>
          </View>

          <View style={[styles.routeFooterActions, { gap: rs(10) }]}>
            <ToolbarButton
              rs={rs}
              icon="refresh-outline"
              label={routeLoading ? 'Güncelleniyor...' : 'Rotayı Yenile'}
              variant="solid"
              onPress={handleShowRoute}
              disabled={routeLoading}
            />
            <ToolbarButton
              rs={rs}
              icon="map-outline"
              label="Maps'te Aç"
              onPress={handleOpenMaps}
            />
          </View>
          <AppFooter />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <DetailHeader
        insets={insets}
        rs={rs}
        horizontalPadding={horizontalPadding}
        userName={user?.name}
        onBack={goBackToTasks}
        title="Görev Detayı"
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: insets.bottom + rs(80),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.topCard, { padding: rs(16), borderRadius: rs(14), marginTop: rs(12) }]}>
          <View style={styles.badgeRow}>
            <View style={styles.stepBadgeInline}>
              <Text style={styles.stepBadgeText}>Adım 1 / 2</Text>
            </View>
            <View style={[styles.statusDot, { backgroundColor: '#eab308' }]} />
            <Text style={styles.smCode}>SM-{issue.id}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>{statusInfo.label.toUpperCase()}</Text>
            </View>
          </View>

          <Text style={[styles.taskTitle, { fontSize: rs(20) }]}>{issue.title}</Text>
          <Text style={styles.taskDesc}>{issue.description}</Text>

          <View style={[styles.topActions, { gap: rs(10) }]}>
            <ToolbarButton
              rs={rs}
              icon="arrow-back-outline"
              label="Görevler"
              onPress={goBackToTasks}
            />
            <ToolbarButton
              rs={rs}
              icon="navigate-outline"
              label={routeLoading ? 'Hesaplanıyor...' : 'Rota ve Mesafe'}
              variant="solid"
              onPress={handleShowRoute}
              disabled={routeLoading}
            />
          </View>
        </View>

        {routeError ? <Text style={styles.routeErrorText}>{routeError}</Text> : null}

        <View style={[styles.infoCard, { padding: rs(16), borderRadius: rs(14) }]}>
          <View style={styles.infoCardHead}>
            <Text style={styles.infoCardTitle}>GÖREV BİLGİLERİ</Text>
            <Text style={styles.infoCardCode}>SM-{issue.id}</Text>
          </View>
          <View style={styles.divider} />

          <InfoRow label="Kategori" value={issue.Category?.name || issue.aiCategory || 'Genel'} />
          <InfoRow
            label="Öncelik"
            value={PRIORITY_LABELS[issue.aiPriority] || 'Orta'}
            alert
          />
          <InfoRow
            label="Atanma Tarihi"
            value={formatPersonnelDetailDate(issue.updatedAt || issue.createdAt)}
          />
          <InfoRow label="Vatandaş" value={issue.citizen?.name || '—'} />
          <InfoRow label="Vatandaş Telefon" value={issue.citizen?.phone || '—'} />

          <Text style={styles.fieldLabel}>Adres</Text>
          <View style={styles.readBox}>
            <Text style={styles.readText}>{issue.adressText}</Text>
          </View>

          {coords ? (
            <>
              <Text style={styles.fieldLabel}>Koordinat</Text>
              <View style={styles.readBox}>
                <Text style={styles.readText}>{formatCoordinateText(coords)}</Text>
                <Ionicons name="copy-outline" size={16} color={colors.textMuted} />
              </View>
            </>
          ) : null}
        </View>

        <View style={[styles.infoCard, { padding: rs(16), borderRadius: rs(14) }]}>
          <Text style={styles.infoCardTitle}>ARIZA FOTOĞRAFI</Text>
          <View style={styles.divider} />
          {photoUrl && !photoLoadFailed ? (
            <Image
              source={{ uri: photoUrl }}
              style={styles.issuePhoto}
              resizeMode="cover"
              onError={() => setPhotoLoadFailed(true)}
            />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="image-outline" size={36} color="#94a3b8" />
              <Text style={styles.photoPlaceholderText}>
                {photoUrl && photoLoadFailed
                  ? 'Görsel yüklenemedi'
                  : 'Bu göreve fotoğraf eklenmemiş'}
              </Text>
            </View>
          )}
          <Text style={styles.photoCaption}>Saha ekibi inceleme öncesi görsel</Text>
        </View>

        {resolutionPhotoUrl ? (
          <View style={[styles.infoCard, { padding: rs(16), borderRadius: rs(14) }]}>
            <Text style={styles.infoCardTitle}>TAMAMLAMA FOTOĞRAFI</Text>
            <View style={styles.divider} />
            {resolutionPhotoLoadFailed ? (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="image-outline" size={36} color="#94a3b8" />
                <Text style={styles.photoPlaceholderText}>Görsel yüklenemedi</Text>
              </View>
            ) : (
              <Image
                source={{ uri: resolutionPhotoUrl }}
                style={styles.issuePhoto}
                resizeMode="cover"
                onError={() => setResolutionPhotoLoadFailed(true)}
              />
            )}
            {issue.resolutionNotes ? (
              <Text style={styles.photoCaption}>{issue.resolutionNotes}</Text>
            ) : null}
          </View>
        ) : null}
        <AppFooter />
      </ScrollView>
    </View>
  );
}

function ToolbarButton({ icon, label, onPress, disabled, rs, variant = 'outline', flex = true }) {
  const isSolid = variant === 'solid';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.toolbarBtn,
        isSolid && styles.toolbarBtnSolid,
        flex && styles.toolbarBtnFlex,
        {
          paddingVertical: rs(11),
          borderRadius: rs(10),
          minHeight: rs(44),
          gap: rs(8),
        },
        pressed && !disabled && styles.toolbarBtnPressed,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Ionicons
        name={icon}
        size={rs(16)}
        color={isSolid ? colors.surface : colors.primary}
      />
      <Text
        style={[
          styles.toolbarBtnText,
          { fontSize: rs(13) },
          isSolid && styles.toolbarBtnTextSolid,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function DetailHeader({ insets, rs, horizontalPadding, userName, onBack, title }) {
  return (
    <View
      style={{
        paddingTop: insets.top + rs(8),
        paddingBottom: rs(10),
        paddingHorizontal: horizontalPadding,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
      }}
    >
      <Pressable onPress={onBack} hitSlop={8}>
        <Ionicons name="arrow-back" size={rs(22)} color={colors.text} />
      </Pressable>
      <Text style={{ fontSize: rs(16), fontWeight: '800', color: colors.text }}>{title}</Text>
      <HeaderProfileLogout userName={userName || 'Personel'} />
    </View>
  );
}

function InfoRow({ label, value, alert }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {alert ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={styles.alertIcon}>
            <Text style={styles.alertIconText}>!</Text>
          </View>
          <Text style={styles.fieldValue}>{value}</Text>
        </View>
      ) : (
        <Text style={styles.fieldValue}>{value}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  loaderWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { color: colors.danger, marginBottom: 16, textAlign: 'center' },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#dbeafe',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stepBadgeInline: {
    backgroundColor: '#dbeafe',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  stepBadgeText: { fontSize: 10, fontWeight: '800', color: colors.primary },
  topCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  smCode: { fontWeight: '700', color: colors.textMuted, fontSize: 12 },
  statusPill: {
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusPillText: { fontSize: 10, fontWeight: '800', color: colors.textMuted },
  taskTitle: { fontWeight: '800', color: colors.text, marginBottom: 4 },
  taskDesc: { color: colors.textMuted, fontSize: 14, marginBottom: 14 },
  topActions: { flexDirection: 'row' },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  toolbarBtnFlex: {
    flex: 1,
  },
  toolbarBtnSolid: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  toolbarBtnPressed: {
    opacity: 0.9,
  },
  toolbarBtnText: {
    color: colors.primary,
    fontWeight: '700',
  },
  toolbarBtnTextSolid: {
    color: colors.surface,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  outlineBtnText: { color: colors.primary, fontWeight: '800', fontSize: 12, letterSpacing: 0.3 },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.surface, fontWeight: '800', fontSize: 12, letterSpacing: 0.3 },
  disabled: { opacity: 0.7 },
  infoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 12,
  },
  infoCardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoCardTitle: { fontWeight: '800', color: colors.text, fontSize: 13, letterSpacing: 0.3 },
  infoCardCode: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  divider: {
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
    marginVertical: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 4,
  },
  fieldValue: { fontSize: 14, fontWeight: '700', color: colors.text },
  readBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  readText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 18 },
  alertIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconText: { color: colors.surface, fontWeight: '800', fontSize: 12 },
  photoPlaceholder: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    borderRadius: 12,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    gap: 8,
  },
  photoPlaceholderText: { color: colors.textMuted, fontSize: 13 },
  photoCaption: { color: colors.textMuted, fontSize: 12, marginTop: 8 },
  issuePhoto: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
  },
  routeErrorText: {
    color: colors.danger,
    fontSize: 13,
    marginBottom: 10,
  },
  mapLegendStatic: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
    gap: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  brandFooter: {
    backgroundColor: '#eef4ff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  brandFooterTitle: { fontWeight: '800', color: colors.primary, letterSpacing: 0.5 },
  brandFooterCopy: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  headerAvatar: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  routeTitle: { fontWeight: '800', color: colors.text, marginTop: 10 },
  routeSub: { color: colors.textMuted, fontSize: 13, marginTop: 4, marginBottom: 12, lineHeight: 18 },
  routeActionsTop: { flexDirection: 'row' },
  routeStats: { gap: 10, marginBottom: 12 },
  routeStatCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 14,
  },
  routeStatLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  routeStatValue: { fontSize: 22, fontWeight: '800', color: colors.text },
  routeStatHint: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  infoBannerText: { flex: 1, fontSize: 12, color: colors.primary, lineHeight: 17 },
  mapPlaceholder: {
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 12,
  },
  mapLegend: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
    gap: 6,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLine: { width: 16, height: 3, backgroundColor: '#334155', borderRadius: 2 },
  legendText: { fontSize: 11, color: colors.text, fontWeight: '600' },
  routeFooterActions: { flexDirection: 'row' },
});
