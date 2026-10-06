export const SUPER_ADMIN_ISSUE_STATUS = {
  pending: { label: 'BEKLEMEDE', variant: 'pending' },
  assigned: { label: 'ATANDI', variant: 'assigned' },
  in_progress: { label: 'İŞLEMDE', variant: 'progress' },
  resolved: { label: 'ÇÖZÜLDÜ', variant: 'resolved' },
};

export const LOG_LEVEL_DOT = {
  info: '#22c55e',
  warning: '#3b82f6',
  error: '#ef4444',
};

export const LOG_LEVEL_LABEL = {
  info: 'BİLGİ',
  warning: 'UYARI',
  error: 'HATA',
};

export function formatSuperAdminTimeAgo(dateString) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'AZ ÖNCE';
  if (minutes < 60) return `${minutes} DK ÖNCE`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} SAAT ÖNCE`;
  const days = Math.floor(hours / 24);
  return `${days} GÜN ÖNCE`;
}

export function formatSuperAdminDateTime(dateString) {
  return new Date(dateString).toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildSuperAdminStatCards(stats) {
  if (!stats) return [];

  return [
    {
      id: 'SYS-001',
      label: 'AKTİF UYARILAR',
      value: String(stats.urgentAlerts ?? 0),
      sub: 'Kritik öncelikli açık bildirim',
      footer: `${stats.pending ?? 0} beklemede`,
      footerTone: stats.urgentAlerts > 0 ? 'danger' : undefined,
      accent: 'red',
    },
    {
      id: 'SYS-002',
      label: 'SİSTEM SAĞLIĞI',
      value: `${stats.systemHealth ?? 0}%`,
      sub: 'Çözüm oranı',
      progress: stats.systemHealth ?? 0,
      accent: 'blue',
    },
    {
      id: 'SYS-003',
      label: 'SAHA EKİPLERİ',
      value: String(stats.fieldTeams?.total ?? 0),
      sub: `${stats.fieldTeams?.available ?? 0} müsait · ${stats.fieldTeams?.busy ?? 0} meşgul`,
      showAvatars: (stats.fieldTeams?.total ?? 0) > 0,
      accent: 'blue',
    },
    {
      id: 'SYS-004',
      label: 'BEKLEYEN GÖREVLER',
      value: String(stats.pendingTasks ?? 0),
      sub: 'Açık / devam eden işler',
      footer: `${stats.inReview ?? 0} saha operasyonunda`,
      accent: 'navy',
    },
  ];
}

export function buildSuperAdminStatCardSkeletons() {
  return [
    { id: 'SYS-001', label: 'AKTİF UYARILAR', value: '—', sub: 'Yükleniyor...', accent: 'red', loading: true },
    { id: 'SYS-002', label: 'SİSTEM SAĞLIĞI', value: '—', sub: 'Yükleniyor...', accent: 'blue', loading: true },
    { id: 'SYS-003', label: 'SAHA EKİPLERİ', value: '—', sub: 'Yükleniyor...', accent: 'blue', loading: true },
    { id: 'SYS-004', label: 'BEKLEYEN GÖREVLER', value: '—', sub: 'Yükleniyor...', accent: 'navy', loading: true },
  ];
}

export function mapSuperAdminIssueRow(issue) {
  const statusInfo = SUPER_ADMIN_ISSUE_STATUS[issue.status] || SUPER_ADMIN_ISSUE_STATUS.pending;
  return {
    id: issue.id,
    code: `SM-${issue.id}`,
    category: issue.Category?.name || 'Genel',
    location: issue.adressText,
    status: statusInfo.label,
    statusVariant: statusInfo.variant,
    createdAt: formatSuperAdminDateTime(issue.createdAt),
  };
}

export function mapSuperAdminLog(log) {
  return {
    id: log.id,
    message: log.message,
    level: log.level,
    levelLabel: LOG_LEVEL_LABEL[log.level] || log.level?.toUpperCase(),
    dotColor: LOG_LEVEL_DOT[log.level] || LOG_LEVEL_DOT.info,
    timeAgo: formatSuperAdminTimeAgo(log.createdAt),
    ipAddress: log.ipAddress,
  };
}
