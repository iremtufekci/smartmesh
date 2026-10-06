import { resolveMediaUrl } from './media';

export const STATUS_MAP = {
  pending: { label: 'İNCELEMEDE', variant: 'blue' },
  assigned: { label: 'PROGRAMLANDI', variant: 'gray' },
  in_progress: { label: 'EKİP YOLDA', variant: 'blue' },
  resolved: { label: 'TAMAMLANDI', variant: 'green' },
};

export function getCategoryStyle(categoryName = '') {
  const name = categoryName.toLowerCase();
  if (name.includes('elektr')) return { category: 'electric', dotColor: 'red' };
  if (name.includes('su') || name.includes('kanal')) return { category: 'water', dotColor: 'blue' };
  if (name.includes('yol')) return { category: 'road', dotColor: 'gray' };
  if (name.includes('temiz')) return { category: 'cleaning', dotColor: 'green' };
  if (name.includes('park')) return { category: 'park', dotColor: 'blue' };
  return { category: 'road', dotColor: 'gray' };
}

export function formatTimeAgo(dateString) {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes} dakika önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  return `${days} gün önce`;
}

export function resolveIssueCategoryName(issue) {
  return issue?.Category?.name || issue?.category?.name || issue?.aiCategory || 'Genel';
}

export function mapIssueToCard(issue) {
  const statusInfo = STATUS_MAP[issue.status] || STATUS_MAP.pending;
  const categoryName = resolveIssueCategoryName(issue);
  const catStyle = getCategoryStyle(categoryName);

  return {
    id: issue.id,
    ...catStyle,
    categoryLabel: categoryName.toUpperCase(),
    code: `SM-${issue.id}`,
    title: issue.title,
    location: issue.adressText || issue.addressText || 'Adres belirtilmedi',
    status: statusInfo.label,
    statusVariant: statusInfo.variant,
    time: formatTimeAgo(issue.createdAt),
    image: resolveMediaUrl(issue.photoUrl || issue.imageUrl),
  };
}
export function getFirstName(name = '') {
  return name.trim().split(/\s+/)[0] || 'Vatandaş';
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'V';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function pickRandomItems(items = [], count = 10) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
