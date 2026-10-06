export const TRACKING_STATUS_FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'pending', label: 'Beklemede' },
  { id: 'assigned', label: 'Atandı' },
  { id: 'in_progress', label: 'İşlemde' },
];

export const ACTIVE_STATUSES = ['pending', 'assigned', 'in_progress'];

export const TRACKING_STATUS_META = {
  pending: { label: 'Beklemede', variant: 'pending', dot: '#eab308', border: '#eab308' },
  assigned: { label: 'Atandı', variant: 'assigned', dot: '#f97316', border: '#f97316' },
  in_progress: { label: 'İşlemde', variant: 'progress', dot: '#3b82f6', border: '#3b82f6' },
  resolved: { label: 'Tamamlandı', variant: 'resolved', dot: '#22c55e', border: '#22c55e' },
};

export const PRIORITY_LABELS = {
  low: 'Düşük',
  medium: 'Orta',
  high: 'Yüksek',
};

export function resolveIssueCategoryName(issue) {
  return issue?.Category?.name || issue?.category?.name || issue?.aiCategory || 'Genel';
}

export function normalizeTrackingStatus(status) {
  const value = String(status || 'pending').trim().toLowerCase();
  if (ACTIVE_STATUSES.includes(value) || value === 'resolved') return value;
  return 'pending';
}

export function formatTrackingDate(dateString) {
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function mapIssueToTracking(issue) {
  const status = normalizeTrackingStatus(issue.status);
  const statusInfo = TRACKING_STATUS_META[status] || TRACKING_STATUS_META.pending;

  return {
    id: issue.id,
    code: `SM-${issue.id}`,
    title: issue.title,
    description: issue.description || '',
    category: resolveIssueCategoryName(issue),
    aiCategory: issue.aiCategory || null,
    priorityLabel: PRIORITY_LABELS[issue.aiPriority] || 'Orta',
    adressText: issue.adressText || issue.addressText || '',
    status,
    statusLabel: statusInfo.label,
    statusVariant: statusInfo.variant,
    dot: statusInfo.dot,
    borderColor: statusInfo.border,
    createdAt: formatTrackingDate(issue.createdAt),
    photoUrl: issue.photoUrl,
  };
}

export function matchesTrackingFilter(issue, filterId) {
  if (filterId === 'all') return ACTIVE_STATUSES.includes(issue.status);
  return issue.status === filterId;
}

export function getCoordinates(issue) {
  const coords = issue?.location?.coordinates;
  if (Array.isArray(coords) && coords.length >= 2) {
    return { lng: coords[0], lat: coords[1] };
  }
  if (issue?.latitude && issue?.longitude) {
    return { lng: issue.longitude, lat: issue.latitude };
  }
  return null;
}
