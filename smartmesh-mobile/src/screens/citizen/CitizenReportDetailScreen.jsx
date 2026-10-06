import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import CitizenMobileHeader from '../../components/citizen/CitizenMobileHeader';
import { colors, spacing } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as issueService from '../../services/issueService';
import { resolveMediaUrl } from '../../utils/media';
import {
  PRIORITY_LABELS,
  TRACKING_STATUS_META,
  formatTrackingDate,
  getCoordinates,
  normalizeTrackingStatus,
  resolveIssueCategoryName,
} from '../../utils/trackingHelpers';

function SectionCard({ title, icon, code, children }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleRow}>
          <Ionicons name={icon} size={18} color="#1e3a8a" />
          <Text style={styles.cardTitle}>{title}</Text>
        </View>
        {code ? <Text style={styles.cardCode}>{code}</Text> : null}
      </View>
      <View style={styles.cardDivider} />
      {children}
    </View>
  );
}

export default function CitizenReportDetailScreen({ route, navigation }) {
  const { user } = useAuth();
  const issueId = route.params?.issueId;
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!issueId) return;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await issueService.getIssueById(issueId);
        setIssue(data);
      } catch {
        setError('Şikayet detayı yüklenirken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [issueId]);

  const status = normalizeTrackingStatus(issue?.status);
  const statusInfo = TRACKING_STATUS_META[status] || TRACKING_STATUS_META.pending;
  const categoryName = resolveIssueCategoryName(issue);
  const coordinates = useMemo(() => getCoordinates(issue), [issue]);
  const imageUrl = resolveMediaUrl(issue?.photoUrl || issue?.imageUrl);

  const goBack = () => navigation.goBack();

  if (loading) {
    return (
      <View style={styles.container}>
        <CitizenMobileHeader variant="back" onBackPress={goBack} userName={user?.name} />
        <View style={styles.centerBox}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.mutedText}>Şikayet detayı yükleniyor...</Text>
        </View>
      </View>
    );
  }

  if (error || !issue) {
    return (
      <View style={styles.container}>
        <CitizenMobileHeader variant="back" onBackPress={goBack} userName={user?.name} />
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error || 'Şikayet bulunamadı.'}</Text>
          <Pressable style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backBtnText}>← GERİ DÖN</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CitizenMobileHeader variant="back" onBackPress={goBack} userName={user?.name} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={styles.summaryBadges}>
              <View style={[styles.dot, { backgroundColor: statusInfo.dot }]} />
              <Text style={styles.summaryCode}>SM-{issue.id}</Text>
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>{statusInfo.label.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <Pressable style={styles.outlineBackBtn} onPress={goBack}>
            <Ionicons name="arrow-back" size={14} color="#1e3a8a" />
            <Text style={styles.outlineBackText}>GERİ DÖN</Text>
          </Pressable>

          <Text style={styles.summaryTitle}>{issue.title}</Text>
          <Text style={styles.summaryDesc}>{issue.description}</Text>
        </View>

        <SectionCard title="İŞLEM GEÇMİŞİ" icon="time-outline" code={`SM-${issue.id}`}>
          <View style={styles.timelineItem}>
            <View style={styles.timelineIconDone}>
              <Ionicons name="checkmark" size={14} color={colors.surface} />
            </View>
            <View style={styles.timelineBody}>
              <Text style={styles.timelineTitle}>Bildirim Alındı</Text>
              <Text style={styles.timelineDate}>{formatTrackingDate(issue.createdAt)}</Text>
              <View style={styles.timelineQuote}>
                <Text style={styles.timelineQuoteText}>Vatandaş bildirimi sisteme kaydedildi.</Text>
              </View>
            </View>
          </View>

          <View style={styles.timelineItem}>
            <View style={styles.timelineIconDone}>
              <Ionicons name="checkmark" size={14} color={colors.surface} />
            </View>
            <View style={styles.timelineBody}>
              <Text style={styles.timelineTitle}>SmartMesh AI Kategorizasyonu</Text>
              <Text style={styles.timelineDate}>{formatTrackingDate(issue.createdAt)}</Text>
              <View style={styles.timelineQuote}>
                <Text style={styles.timelineQuoteText}>
                  {categoryName} — {PRIORITY_LABELS[issue.aiPriority] || 'Orta'} öncelik
                  {issue.aiCategory ? ' (Groq)' : ''}
                </Text>
              </View>
            </View>
          </View>

          {(status === 'assigned' || status === 'in_progress') && (
            <View style={styles.timelineItem}>
              <View style={styles.timelineIconDone}>
                <Ionicons name="checkmark" size={14} color={colors.surface} />
              </View>
              <View style={styles.timelineBody}>
                <Text style={styles.timelineTitle}>İnceleme / Atama</Text>
                <Text style={styles.timelineDate}>{formatTrackingDate(issue.updatedAt)}</Text>
                <Text style={styles.timelineDesc}>Bildirim ilgili birime yönlendirildi.</Text>
              </View>
            </View>
          )}

          {status === 'in_progress' && (
            <View style={styles.timelineItem}>
              <View style={styles.timelineIconActive}>
                <View style={styles.activeRing} />
              </View>
              <View style={styles.timelineBody}>
                <Text style={styles.timelineTitle}>İşlemde</Text>
                <Text style={styles.timelineDate}>{formatTrackingDate(issue.updatedAt)}</Text>
                <Text style={styles.timelineDesc}>Saha ekibi müdahale ediyor.</Text>
              </View>
            </View>
          )}
        </SectionCard>

        <SectionCard title="DETAYLAR" icon="document-text-outline">
          <View style={styles.detailsGrid}>
            <View style={styles.detailCol}>
              <Text style={styles.infoLabel}>Kategori</Text>
              <Text style={styles.infoVal}>{categoryName}</Text>
              {issue.aiCategory ? (
                <Text style={styles.aiHint}>SmartMesh AI: {issue.aiCategory}</Text>
              ) : null}
            </View>
            <View style={styles.detailCol}>
              <Text style={styles.infoLabel}>Önem Derecesi</Text>
              <View style={styles.priorityRow}>
                <View style={styles.priorityIcon}>
                  <Text style={styles.priorityIconText}>!</Text>
                </View>
                <Text style={styles.priorityText}>
                  {PRIORITY_LABELS[issue.aiPriority] || 'Orta'}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.infoLabel}>Adres</Text>
          <View style={styles.coordBox}>
            <Text style={styles.coordText}>{issue.adressText}</Text>
          </View>

          {coordinates ? (
            <>
              <Text style={[styles.infoLabel, styles.infoLabelSpaced]}>Koordinat Verisi</Text>
              <View style={styles.coordBox}>
                <Text style={styles.coordText}>
                  {coordinates.lat.toFixed(6)}° N, {coordinates.lng.toFixed(6)}° E
                </Text>
              </View>
            </>
          ) : null}
        </SectionCard>

        <View style={styles.mapCard}>
          <Ionicons name="location" size={36} color="#7c3aed" />
          <View style={styles.mapBadge}>
            <View style={styles.gpsDot} />
            <Text style={styles.mapBadgeText} numberOfLines={1}>
              {issue.adressText}
            </Text>
          </View>
        </View>

        <SectionCard title="GÖRSEL EK" icon="image-outline">
          {imageUrl ? (
            <>
              <Image source={{ uri: imageUrl }} style={styles.previewImage} resizeMode="cover" />
              <Text style={styles.imageMeta}>Bildirim Görseli</Text>
            </>
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="image-outline" size={32} color="#94a3b8" />
              <Text style={styles.imagePlaceholderTitle}>{issue.title}</Text>
              <Text style={styles.imageMeta}>Bildirim Görseli</Text>
            </View>
          )}
        </SectionCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef4ff' },
  scrollContent: { padding: spacing.md, paddingBottom: spacing.xl },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: spacing.lg },
  mutedText: { color: colors.textMuted },
  errorText: { color: colors.danger, textAlign: 'center' },
  backBtn: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
  },
  backBtnText: { color: '#1e3a8a', fontWeight: '700', fontSize: 12 },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 18,
    marginBottom: 14,
  },
  summaryTop: { marginBottom: 10 },
  summaryBadges: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  summaryCode: { fontSize: 13, fontWeight: '700', color: colors.text },
  typeBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: { fontSize: 10, fontWeight: '700', color: '#1e3a8a' },
  outlineBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  outlineBackText: { fontSize: 11, fontWeight: '700', color: '#1e3a8a' },
  summaryTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 6 },
  summaryDesc: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 18,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#1e3a8a' },
  cardCode: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  cardDivider: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    marginBottom: 14,
  },
  timelineItem: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  timelineIconDone: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1e3a8a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineIconActive: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#1e3a8a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeRing: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1e3a8a',
  },
  timelineBody: { flex: 1 },
  timelineTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  timelineDate: { fontSize: 12, color: colors.textMuted, marginTop: 2, marginBottom: 6 },
  timelineDesc: { fontSize: 12, color: colors.textMuted },
  timelineQuote: {
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
  },
  timelineQuoteText: { fontSize: 12, color: '#1e3a8a', fontStyle: 'italic' },
  detailsGrid: { flexDirection: 'row', gap: 16, marginBottom: 14 },
  detailCol: { flex: 1 },
  infoLabel: { fontSize: 11, fontWeight: '700', color: colors.textMuted, marginBottom: 4 },
  infoLabelSpaced: { marginTop: 10 },
  infoVal: { fontSize: 15, fontWeight: '700', color: colors.text },
  aiHint: { fontSize: 11, color: '#2563eb', marginTop: 4, fontWeight: '600' },
  priorityRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  priorityIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#ea580c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityIconText: { color: '#ea580c', fontWeight: '800', fontSize: 11 },
  priorityText: { fontSize: 15, fontWeight: '700', color: '#ea580c' },
  coordBox: {
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 4,
  },
  coordText: { fontSize: 12, color: '#1e3a8a', lineHeight: 18 },
  mapCard: {
    height: 180,
    backgroundColor: '#e0f2fe',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#bae6fd',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    overflow: 'hidden',
  },
  mapBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gpsDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e' },
  mapBadgeText: { flex: 1, fontSize: 11, color: colors.text },
  imagePlaceholder: {
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  imagePlaceholderTitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  previewImage: {
    width: '100%',
    height: 160,
    borderRadius: 10,
    marginBottom: 8,
  },
  imageMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
});
