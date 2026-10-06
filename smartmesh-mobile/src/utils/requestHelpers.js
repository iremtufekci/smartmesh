const ONGOING_STATUSES = ['pending', 'assigned', 'in_progress'];

export const STATUS_FILTERS = ['Tümü', 'İşlemde', 'Tamamlandı', 'İptal Edildi'];

export const REQUESTS_PER_PAGE = 10;

export function mapIssueStatus(status) {
  if (status === 'resolved') {
    return { label: 'Tamamlandı', variant: 'completed' };
  }
  if (status === 'cancelled') {
    return { label: 'İptal Edildi', variant: 'cancelled' };
  }
  return { label: 'İşlemde', variant: 'progress' };
}

export function formatRequestDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function mapIssueToRequest(issue) {
  const statusInfo = mapIssueStatus(issue.status);
  const categoryName =
    issue.Category?.name || issue.category?.name || issue.aiCategory || 'Genel';

  return {
    id: issue.id,
    requestNo: `SM-${issue.id}`,
    status: statusInfo.label,
    statusVariant: statusInfo.variant,
    backendStatus: issue.status,
    category: categoryName,
    aiCategory: issue.aiCategory || null,
    priorityLabel:
      issue.aiPriority === 'high' ? 'Yüksek' : issue.aiPriority === 'low' ? 'Düşük' : 'Orta',
    categoryId: issue.categoryId,
    date: formatRequestDate(issue.createdAt),
    title: issue.title,
    description: issue.description || '',
  };
}

export function matchesStatusFilter(request, filter) {
  if (filter === 'Tümü') return true;
  if (filter === 'İşlemde') return ONGOING_STATUSES.includes(request.backendStatus);
  if (filter === 'Tamamlandı') return request.backendStatus === 'resolved';
  if (filter === 'İptal Edildi') return request.backendStatus === 'cancelled';
  return true;
}
