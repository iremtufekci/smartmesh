export const MODULE_LABELS = {
  auth: 'KİMLİK',
  field_ops: 'SAHA OPS',
  database: 'VERİTABANI',
  sys: 'SİSTEM',
};

export const MODULE_FILTER_OPTIONS = [
  { value: 'all', label: 'Tüm Modüller' },
  { value: 'auth', label: 'Kimlik Doğrulama' },
  { value: 'field_ops', label: 'Saha Operasyonları' },
  { value: 'database', label: 'Veritabanı' },
  { value: 'sys', label: 'Sistem' },
];

export const LEVEL_LABELS = {
  info: 'BİLGİ',
  warning: 'UYARI',
  error: 'HATA',
};

export const LEVEL_STYLES = {
  info: { bg: '#dbeafe', color: '#1d4ed8' },
  warning: { bg: '#ffedd5', color: '#c2410c' },
  error: { bg: '#fee2e2', color: '#b91c1c' },
};

export const DATE_PERIOD_OPTIONS = [
  { value: 'all', label: 'Tüm Zamanlar' },
  { value: '24h', label: 'Son 24 Saat' },
  { value: '7d', label: 'Son 7 Gün' },
  { value: '30d', label: 'Son 30 Gün' },
];

export const SEVERITY_OPTIONS = [
  { value: 'all', label: 'Tüm Seviyeler' },
  { value: 'info', label: 'Bilgi' },
  { value: 'warning', label: 'Uyarı' },
  { value: 'error', label: 'Hata' },
];

const DATE_PERIOD_MS = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

export function detectLogModule(message = '') {
  const text = message.toLowerCase();
  if (['giriş', 'şifre', 'askı', 'kimlik', 'oturum'].some((term) => text.includes(term))) {
    return 'auth';
  }
  if (['bildirim', 'personel', 'atandı', 'çözüldü', 'sm-'].some((term) => text.includes(term))) {
    return 'field_ops';
  }
  if (['veritabanı', 'database', 'replika', 'sorgu', 'connection timeout'].some((term) => text.includes(term))) {
    return 'database';
  }
  return 'sys';
}

export function formatLogTimestamp(dateString) {
  return new Date(dateString).toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function getLogEntityId(log) {
  const smMatch = log.message?.match(/SM-\d+/i);
  if (smMatch) return smMatch[0].toUpperCase();
  if (log.ipAddress) return log.ipAddress;
  return `LOG-${log.id}`;
}

export function getDateFromPeriod(period) {
  if (!period || period === 'all') return undefined;
  const ms = DATE_PERIOD_MS[period];
  if (!ms) return undefined;
  return new Date(Date.now() - ms).toISOString();
}

export function mapSystemLogEntry(log) {
  const moduleKey = detectLogModule(log.message);
  const level = log.level || 'info';
  const levelStyle = LEVEL_STYLES[level] || LEVEL_STYLES.info;

  return {
    id: log.id,
    moduleKey,
    moduleLabel: MODULE_LABELS[moduleKey] || MODULE_LABELS.sys,
    entityId: getLogEntityId(log),
    timestamp: formatLogTimestamp(log.createdAt),
    level,
    levelLabel: LEVEL_LABELS[level] || level.toUpperCase(),
    levelStyle,
    message: log.message,
  };
}

export function buildLogQueryParams(filters = {}) {
  const params = {};
  const dateFrom = getDateFromPeriod(filters.datePeriod);
  if (dateFrom) params.dateFrom = dateFrom;
  if (filters.module && filters.module !== 'all') params.module = filters.module;
  if (filters.severity && filters.severity !== 'all') params.level = filters.severity;
  if (filters.keyword?.trim()) params.search = filters.keyword.trim();
  return params;
}
