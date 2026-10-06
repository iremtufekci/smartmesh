export const ONLINE_WINDOW_MS = 30 * 60 * 1000;

export const WORKER_STATUS_LABELS = {
  available: 'Müsait',
  busy: 'Meşgul',
  offline: 'Çevrimdışı',
};

export const ROLE_LABELS = {
  admin: 'Belediye Admin',
  worker: 'Saha Personeli',
  citizen: 'Vatandaş',
};

export function formatUserDateTime(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getUserInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function isUserOnline(lastLoginAt) {
  if (!lastLoginAt) return false;
  return Date.now() - new Date(lastLoginAt).getTime() <= ONLINE_WINDOW_MS;
}

export function formatAdminId(id) {
  return `BL-ADM-${String(id).padStart(3, '0')}`;
}

export function formatWorkerId(id) {
  return `SM-PER-${String(id).padStart(3, '0')}`;
}

export function formatCitizenId(id) {
  return `SM-VAT-${String(id).padStart(3, '0')}`;
}

export function buildAdminStatCards(stats, loading) {
  const offline = Math.max(0, (stats?.total || 0) - (stats?.online || 0));
  return [
    {
      id: 'ADM-001',
      label: 'TOPLAM ADMIN',
      value: loading ? '—' : String(stats?.total ?? 0),
      footer: 'Kayıtlı admin hesapları',
      accent: 'blue',
    },
    {
      id: 'ADM-002',
      label: 'ONLINE',
      value: loading ? '—' : String(stats?.online ?? 0),
      footer: 'Son 30 dk içinde giriş yapan',
      accent: 'green',
    },
    {
      id: 'ADM-003',
      label: 'ÇEVRİMDIŞI',
      value: loading ? '—' : String(offline),
      footer: 'Şu an çevrimdışı adminler',
      accent: 'red',
    },
  ];
}

export function buildManagedStatCards(stats, isWorkerTab, loading) {
  const current = isWorkerTab ? stats?.workers : stats?.citizens;
  const prefix = isWorkerTab ? 'PER' : 'VAT';
  return [
    {
      id: `${prefix}-001`,
      label: 'TOPLAM',
      value: loading ? '—' : String(current?.total ?? 0),
      footer: isWorkerTab ? 'Kayıtlı saha personeli' : 'Kayıtlı vatandaş',
      accent: 'blue',
    },
    {
      id: `${prefix}-002`,
      label: 'ONLINE',
      value: loading ? '—' : String(current?.online ?? 0),
      footer: 'Son 30 dk içinde giriş yapan',
      accent: 'green',
    },
    {
      id: `${prefix}-003`,
      label: 'ASKIDA',
      value: loading ? '—' : String(current?.suspended ?? 0),
      footer: 'Askıya alınmış hesaplar',
      accent: 'red',
    },
  ];
}

export function mapAdminListRow(admin) {
  return {
    id: admin.id,
    code: formatAdminId(admin.id),
    name: admin.name,
    email: admin.email,
    lastLogin: formatUserDateTime(admin.lastLoginAt),
    isOnline: admin.isOnline,
  };
}

export function mapManagedListRow(user, isWorkerTab) {
  return {
    id: user.id,
    code: isWorkerTab ? formatWorkerId(user.id) : formatCitizenId(user.id),
    name: user.name,
    email: user.email,
    meta: isWorkerTab
      ? `${WORKER_STATUS_LABELS[user.workerStatus] || '—'} · ${user.activeTasks || 0} görev`
      : `${user.reportCount || 0} bildirim`,
    accountStatus: user.accountStatus,
    lastLogin: formatUserDateTime(user.lastLoginAt),
    isOnline: user.isOnline,
    role: isWorkerTab ? 'worker' : 'citizen',
  };
}
