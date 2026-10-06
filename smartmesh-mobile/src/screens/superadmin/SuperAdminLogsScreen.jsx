import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SuperAdminLogCard from '../../components/superadmin/SuperAdminLogCard';
import SuperAdminMobileHeader from '../../components/superadmin/SuperAdminMobileHeader';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as superAdminService from '../../services/superAdminService';
import {
  DATE_PERIOD_OPTIONS,
  MODULE_FILTER_OPTIONS,
  SEVERITY_OPTIONS,
  buildLogQueryParams,
  mapSystemLogEntry,
} from '../../utils/superAdminLogHelpers';
import { useResponsive } from '../../utils/responsive';

const DEFAULT_FILTERS = {
  datePeriod: 'all',
  module: 'all',
  severity: 'all',
  keyword: '',
};

function FilterSelect({ label, value, options, onChange, rs }) {
  const current = options.find((option) => option.value === value)?.label || options[0].label;

  return (
    <View style={[styles.filterField, { marginBottom: rs(12) }]}>
      <Text style={[styles.filterLabel, { fontSize: rs(10) }]}>{label}</Text>
      <Pressable
        style={[styles.filterSelect, { paddingVertical: rs(11), paddingHorizontal: rs(12), marginTop: rs(6) }]}
        onPress={() => {
          const index = options.findIndex((option) => option.value === value);
          const next = options[(index + 1) % options.length];
          onChange(next.value);
        }}
      >
        <Text style={[styles.filterSelectText, { fontSize: rs(13) }]}>{current}</Text>
        <Ionicons name="chevron-down" size={rs(16)} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

export default function SuperAdminLogsScreen() {
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await superAdminService.getSystemLogs(buildLogQueryParams(filters));
      setLogs(Array.isArray(data) ? data : []);
    } catch {
      setError('Sistem logları yüklenirken bir hata oluştu.');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const logEntries = useMemo(() => logs.map(mapSystemLogEntry), [logs]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <View style={styles.container}>
      <SuperAdminMobileHeader userName={user?.name} />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingTop: rs(14),
          paddingBottom: bottomScrollPadding + rs(80),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tagRow}>
          <View style={styles.tagDot} />
          <Text style={[styles.tag, { fontSize: rs(11) }]}>SM-LOG-VIEWER-01</Text>
        </View>

        <Text style={[styles.title, { fontSize: rs(isSmall ? 22 : 26) }]}>Sistem Logları</Text>
        <Text style={[styles.subtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
          Altyapı bakımı, kimlik doğrulama olayları ve saha operasyonları için sistem denetim kayıtları.
        </Text>

        <Pressable
          style={[styles.filtersCard, { padding: rs(14), borderRadius: rs(12), marginTop: rs(16) }]}
          onPress={() => setFiltersOpen((open) => !open)}
        >
          <Text style={[styles.filtersTitle, { fontSize: rs(13) }]}>FİLTRELER</Text>
          <Ionicons
            name={filtersOpen ? 'chevron-up' : 'chevron-down'}
            size={rs(18)}
            color={colors.textMuted}
          />
        </Pressable>

        {filtersOpen ? (
          <View style={[styles.filtersPanel, { padding: rs(14), borderRadius: rs(12) }]}>
            <FilterSelect
              label="TARİH ARALIĞI"
              value={filters.datePeriod}
              options={DATE_PERIOD_OPTIONS}
              onChange={(value) => updateFilter('datePeriod', value)}
              rs={rs}
            />
            <FilterSelect
              label="SİSTEM MODÜLÜ"
              value={filters.module}
              options={MODULE_FILTER_OPTIONS}
              onChange={(value) => updateFilter('module', value)}
              rs={rs}
            />
            <FilterSelect
              label="SEVİYE"
              value={filters.severity}
              options={SEVERITY_OPTIONS}
              onChange={(value) => updateFilter('severity', value)}
              rs={rs}
            />
            <View style={styles.filterField}>
              <Text style={[styles.filterLabel, { fontSize: rs(10) }]}>ANAHTAR KELİME</Text>
              <TextInput
                style={[styles.keywordInput, { fontSize: rs(13), paddingVertical: rs(11), paddingHorizontal: rs(12), marginTop: rs(6) }]}
                value={filters.keyword}
                onChangeText={(text) => updateFilter('keyword', text)}
                placeholder="Log mesajında ara..."
                placeholderTextColor="#94a3b8"
              />
            </View>
            <Pressable style={[styles.applyBtn, { paddingVertical: rs(11), borderRadius: rs(8), marginTop: rs(4) }]} onPress={loadLogs}>
              <Text style={[styles.applyBtnText, { fontSize: rs(13) }]}>Filtreleri Uygula</Text>
            </Pressable>
          </View>
        ) : null}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {loading ? (
          <Text style={styles.emptyText}>Loglar yükleniyor...</Text>
        ) : logEntries.length === 0 ? (
          <Text style={styles.emptyText}>Filtrelere uygun log kaydı bulunamadı.</Text>
        ) : (
          <View style={{ marginTop: rs(14) }}>
            {logEntries.map((log) => (
              <SuperAdminLogCard key={log.id} {...log} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tagDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#38bdf8',
  },
  tag: {
    color: '#0284c7',
    fontWeight: '700',
    fontFamily: 'monospace',
    letterSpacing: 0.4,
  },
  title: {
    fontWeight: '800',
    color: colors.primary,
    marginTop: 10,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 6,
  },
  filtersCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filtersTitle: {
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.4,
  },
  filtersPanel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 8,
  },
  filterField: {},
  filterLabel: {
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  filterSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
  },
  filterSelectText: {
    color: colors.text,
    fontWeight: '600',
  },
  keywordInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    color: colors.text,
  },
  applyBtn: {
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  applyBtnText: {
    color: colors.surface,
    fontWeight: '800',
  },
  errorText: {
    color: colors.danger,
    marginTop: 12,
    fontSize: 13,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 16,
  },
});
