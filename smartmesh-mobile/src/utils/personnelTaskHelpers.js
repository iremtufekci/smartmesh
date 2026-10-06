import { resolveMediaUrl } from './media';

export const PERSONNEL_PRIORITY_LABELS = {
  high: 'YÜKSEK',
  medium: 'ORTA',
  low: 'DÜŞÜK',
};

export const PERSONNEL_STATUS_LABELS = {
  pending: { label: 'Atandı', variant: 'assigned' },
  assigned: { label: 'Atandı', variant: 'assigned' },
  in_progress: { label: 'İşlemde', variant: 'progress' },
  resolved: { label: 'Tamamlandı', variant: 'completed' },
};

export const PERSONNEL_PRIORITY_DOTS = {
  high: '#ef4444',
  medium: '#3b82f6',
  low: '#94a3b8',
};

export function formatPersonnelTaskDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPersonnelDetailDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isActivePersonnelTask(task) {
  return task?.status !== 'resolved';
}

export function isCompletedPersonnelTask(task) {
  return task?.status === 'resolved';
}

export function getTaskCoordinates(issue) {
  if (issue?.latitude != null && issue?.longitude != null) {
    return { lat: issue.latitude, lng: issue.longitude };
  }
  const coords = issue?.location?.coordinates;
  if (Array.isArray(coords) && coords.length >= 2) {
    return { lng: coords[0], lat: coords[1] };
  }
  return null;
}

export function formatCoordinateText(coords) {
  if (!coords) return '—';
  return `${Math.abs(coords.lat).toFixed(6)}° N, ${Math.abs(coords.lng).toFixed(6)}° E`;
}

export function formatRouteDistance(meters) {
  if (meters == null) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function mapIssueToPersonnelTask(issue) {
  const priority = issue.aiPriority || 'medium';
  const statusInfo = PERSONNEL_STATUS_LABELS[issue.status] || PERSONNEL_STATUS_LABELS.assigned;

  return {
    id: issue.id,
    code: `SM-${issue.id}`,
    title: issue.title,
    description: issue.description,
    category: issue.Category?.name || 'Genel',
    location: issue.adressText,
    priority,
    priorityLabel: PERSONNEL_PRIORITY_LABELS[priority] || 'ORTA',
    priorityDot: PERSONNEL_PRIORITY_DOTS[priority] || PERSONNEL_PRIORITY_DOTS.medium,
    status: issue.status,
    statusLabel: statusInfo.label,
    statusVariant: statusInfo.variant,
    assignedAt: formatPersonnelTaskDate(issue.updatedAt || issue.createdAt),
    isCompleted: issue.status === 'resolved',
    isInProgress: issue.status === 'in_progress',
    photoUrl: issue.photoUrl || null,
    imageUrl: getIssuePhotoUrl(issue),
    raw: issue,
  };
}

export function getIssuePhotoUrl(issue) {
  return resolveMediaUrl(issue?.photoUrl || issue?.imageUrl);
}

export function getIssueResolutionPhotoUrl(issue) {
  return resolveMediaUrl(issue?.resolutionPhotoUrl);
}

export function getCategoryIconName(category = '') {
  const value = category.toLowerCase();
  if (value.includes('su') || value.includes('kanal')) return 'water-outline';
  if (value.includes('elektr')) return 'flash-outline';
  return 'briefcase-outline';
}
