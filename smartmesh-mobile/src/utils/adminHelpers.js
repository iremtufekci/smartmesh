export const ADMIN_CATEGORY_COLORS = [
  '#f97316',
  '#ef4444',
  '#3b82f6',
  '#22c55e',
  '#eab308',
  '#8b5cf6',
  '#06b6d4',
  '#94a3b8',
];

export const ADMIN_STATUS_DISPLAY = {
  pending: { label: 'BEKLEYEN', variant: 'pending' },
  assigned: { label: 'İNCELEMEDE', variant: 'review' },
  in_progress: { label: 'İŞLEMDE', variant: 'review' },
  resolved: { label: 'ÇÖZÜLDÜ', variant: 'resolved' },
};

export function formatAdminTimeAgo(dateString) {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Az Önce';
  if (minutes < 60) return `${minutes} Dakika Önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} Saat Önce`;
  const days = Math.floor(hours / 24);
  return `${days} Gün Önce`;
}

export function mapAdminRecentIssue(issue) {
  const statusInfo = ADMIN_STATUS_DISPLAY[issue.status] || ADMIN_STATUS_DISPLAY.pending;
  return {
    id: `#SM-${issue.id}`,
    issueId: issue.id,
    subject: issue.title || 'Başlıksız bildirim',
    location: issue.adressText || issue.addressText || 'Adres belirtilmedi',
    status: statusInfo.label,
    statusVariant: statusInfo.variant,
    time: formatAdminTimeAgo(issue.createdAt),
  };
}

export function buildAdminStatCards(stats, loading) {
  return [
    {
      id: 'STAT_ID_01',
      label: 'BEKLEYEN RAPORLAR',
      value: loading ? '...' : String(stats.pending),
      dot: 'red',
      footer: 'Sistemde bekleyen bildirimler',
    },
    {
      id: 'STAT_ID_02',
      label: 'İNCELEMEDE OLANLAR',
      value: loading ? '...' : String(stats.inReview),
      dot: 'yellow',
      footer: 'Aktif değerlendirme süreci',
    },
    {
      id: 'STAT_ID_03',
      label: 'ÇÖZÜLEN VAKALAR',
      value: loading ? '...' : String(stats.resolved),
      dot: 'green',
      footer: loading ? '...' : `%${stats.successRate} başarı oranı`,
    },
  ];
}
