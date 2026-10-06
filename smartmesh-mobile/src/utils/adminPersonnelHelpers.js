import { getInitials } from './issueHelpers';
import {
  getIssueLocationText,
  getWorkerStatusLabel,
  getWorkerStatusVariant,
  matchesWorkerFilter,
} from './adminReportHelpers';

export const PERSONNEL_STATUS_FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'available', label: 'Müsait' },
  { id: 'assigned', label: 'Atandı' },
  { id: 'busy', label: 'Meşgul' },
];

export const ISSUE_STATUS_LABELS = {
  pending: 'Beklemede',
  assigned: 'Atandı',
  in_progress: 'İşlemde',
  resolved: 'Çözüldü',
};

export function normalizeWorker(worker) {
  if (!worker) return null;
  return {
    ...worker,
    activeTasks: Number(worker.activeTasks) || 0,
    inProgressTasks: Number(worker.inProgressTasks) || 0,
    status: worker.status || worker.workerStatus || 'available',
  };
}

export function normalizeWorkers(workers = []) {
  return workers.map(normalizeWorker).filter(Boolean);
}
export function formatPersonnelDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function computePersonnelStats(workers = []) {
  const available = workers.filter(
    (w) => w.status === 'available' && w.activeTasks === 0,
  ).length;
  const busy = workers.filter((w) => w.status === 'busy').length;
  const assigned = workers.filter(
    (w) => w.status !== 'busy' && w.activeTasks > 0,
  ).length;

  return {
    total: workers.length,
    available,
    busy,
    assigned,
  };
}

export function filterPersonnelWorkers(workers, searchQuery, statusFilter) {
  const term = searchQuery.trim().toLowerCase();
  return workers.filter((worker) => {
    const matchesSearch =
      !term ||
      worker.name.toLowerCase().includes(term) ||
      worker.email.toLowerCase().includes(term) ||
      String(worker.id).includes(term) ||
      `sm-${worker.id}`.includes(term);
    return matchesSearch && matchesWorkerFilter(worker, statusFilter);
  });
}

export function mapWorkerToPersonnelRow(worker) {
  return {
    id: worker.id,
    code: `SM-${worker.id}`,
    name: worker.name,
    email: worker.email,
    initials: getInitials(worker.name),
    statusLabel: getWorkerStatusLabel(worker),
    statusVariant: getWorkerStatusVariant(worker),
    taskSummary:
      worker.inProgressTasks > 0
        ? `${worker.inProgressTasks} devam eden`
        : worker.activeTasks > 0
          ? `${worker.activeTasks} atanan`
          : '—',
    raw: worker,
  };
}

export function mapWorkerToProfile(worker) {
  return {
    id: worker.id,
    code: `SM-${worker.id}`,
    name: worker.name,
    email: worker.email,
    initials: getInitials(worker.name),
    statusLabel: getWorkerStatusLabel(worker),
    statusVariant: getWorkerStatusVariant(worker),
    role: 'Saha Personeli',
    activeTasks: worker.activeTasks || 0,
    inProgressTasks: worker.inProgressTasks || 0,
    createdAt: formatPersonnelDate(worker.createdAt),
    raw: worker,
  };
}

export function splitWorkerIssues(issues = []) {
  const active = issues.filter((i) => ['assigned', 'in_progress'].includes(i.status));
  const completed = issues.filter((i) => i.status === 'resolved');
  return { active, completed };
}

export function mapWorkerIssueCard(issue) {
  return {
    id: issue.id,
    code: `SM-${issue.id}`,
    title: issue.title,
    location: getIssueLocationText(issue),
    status: issue.status,
    statusLabel: ISSUE_STATUS_LABELS[issue.status] || issue.status,
  };
}