import { getInitials } from './issueHelpers';

export const REPORT_URGENCY_META = {
  high: { label: 'KRİTİK', variant: 'critical', dot: '#ef4444' },
  medium: { label: 'ORTA', variant: 'medium', dot: '#f97316' },
  low: { label: 'DÜŞÜK', variant: 'low', dot: '#94a3b8' },
};

export const REPORT_STATUS_META = {
  pending: { label: 'BEKLEMEDE', variant: 'pending' },
  assigned: { label: 'ATANDI', variant: 'assigned' },
  in_progress: { label: 'İŞLEMDE', variant: 'progress' },
  resolved: { label: 'ÇÖZÜLDÜ', variant: 'resolved' },
};

export const WORKER_STATUS_FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'available', label: 'Müsait' },
  { id: 'assigned', label: 'Atandı' },
  { id: 'busy', label: 'Meşgul' },
];

export function formatReportTimeAgo(dateString) {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Az önce raporlandı';
  if (minutes < 60) return `${minutes} dakika önce raporlandı`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce raporlandı`;
  const days = Math.floor(hours / 24);
  return `${days} gün önce raporlandı`;
}

export function isIssueAssigned(issue) {
  return Boolean(issue?.assignedWorkerId || issue?.assignedWorker);
}

export function getIssueCoordinates(issue) {
  const coords = issue?.location?.coordinates;
  if (Array.isArray(coords) && coords.length >= 2) {
    return { lng: coords[0], lat: coords[1] };
  }
  if (issue?.latitude != null && issue?.longitude != null) {
    return { lat: issue.latitude, lng: issue.longitude };
  }
  return null;
}

export function getIssueLocationText(issue) {
  if (issue?.adressText?.trim()) return issue.adressText.trim();
  const coords = getIssueCoordinates(issue);
  if (coords) return formatCoordinates(coords.lat, coords.lng);
  return 'Konum bilgisi yok';
}

export function mapIssueToAdminReport(issue) {
  const urgency = REPORT_URGENCY_META[issue.aiPriority] || REPORT_URGENCY_META.medium;
  const statusInfo = REPORT_STATUS_META[issue.status] || REPORT_STATUS_META.pending;
  const coords = getIssueCoordinates(issue);

  return {
    id: issue.id,
    code: `SM-${issue.id}`,
    smCode: `SM-${issue.id}`,
    title: issue.title,
    dotColor: urgency.dot,
    location: getIssueLocationText(issue),
    urgency: urgency.label,
    urgencyVariant: urgency.variant,
    status: issue.status,
    statusLabel: statusInfo.label,
    statusVariant: statusInfo.variant,
    reported: formatReportTimeAgo(issue.createdAt),
    isAssigned: isIssueAssigned(issue),
    assignedWorkerName: issue.assignedWorker?.name || null,
    latitude: coords?.lat ?? null,
    longitude: coords?.lng ?? null,
    raw: issue,
  };
}

export function getWorkerStatusLabel(person) {
  if (person.status === 'busy') return 'MEŞGUL';
  if (person.activeTasks > 0) return 'ATANDI';
  return 'MÜSAİT';
}

export function getWorkerStatusVariant(person) {
  if (person.status === 'busy') return 'busy';
  if (person.activeTasks > 0) return 'assigned';
  return 'available';
}

export function isWorkerAssignable(person) {
  return person.status !== 'busy';
}

export function matchesWorkerFilter(worker, filter) {
  if (filter === 'all') return true;
  if (filter === 'busy') return worker.status === 'busy';
  if (filter === 'assigned') return worker.status !== 'busy' && worker.activeTasks > 0;
  return worker.status === 'available' && worker.activeTasks === 0;
}

export function formatCoordinates(lat, lng) {
  if (lat == null || lng == null) return 'Konum bilgisi yok';
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function mapWorkerToCard(person) {
  return {
    id: person.id,
    name: person.name,
    email: person.email,
    initials: getInitials(person.name),
    statusLabel: getWorkerStatusLabel(person),
    statusVariant: getWorkerStatusVariant(person),
    assignable: isWorkerAssignable(person),
  };
}
