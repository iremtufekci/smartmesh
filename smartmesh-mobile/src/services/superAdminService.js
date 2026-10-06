import { USE_MOCK_API } from '../config/devMode';
import * as mock from '../mocks/mockData';

async function getApi() {
  const { default: api } = await import('./api');
  return api;
}

function throwApiError(err, fallback) {
  const message =
    err?.response?.data?.error ||
    err?.response?.data?.hata ||
    err?.message ||
    fallback;
  throw new Error(message);
}

function mapNodeStatus(status) {
  if (status === 'ONLINE') return 'healthy';
  if (status === 'DEGRADED') return 'warning';
  return 'error';
}

function formatConfigLogTimestamp(dateString) {
  return new Date(dateString).toLocaleString('tr-TR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).replace(',', '');
}

function mapConfigLogEntry(log) {
  const level = log.level || 'info';
  return {
    id: log.id,
    timestamp: formatConfigLogTimestamp(log.createdAt),
    actor: log.userId ? `USR_${log.userId}` : 'SYS_AUTO',
    action: String(log.message || 'LOG').slice(0, 48),
    status: level === 'error' ? 'ERROR' : level === 'warning' ? 'WARNING' : 'SUCCESS',
  };
}

function mapConsoleSettingsResponse(data) {
  const arch = data.architecture || {};
  const operational = data.operational || {};
  const compliance = data.compliance || {};
  const nodes = data.clusterNodes || [];

  return {
    settings: {
      syncIntervalSeconds: arch.syncIntervalSeconds ?? 5,
      latencyThresholdMs: arch.latencyThresholdMs ?? 150,
      loadBalancingStrategy: arch.loadBalancingStrategy ?? 'round-robin',
      dbOptimizationMode: arch.dbOptimizationMode ?? 'automatic',
      clusterNodes: nodes.length
        ? nodes
        : [
            { id: 'NODE_DB1', status: 'healthy' },
            { id: 'NODE_AU1', status: 'healthy' },
            { id: 'NODE_US1', status: 'warning' },
          ],
      mfaRequired: operational.mfaRequired ?? true,
      sessionTimeoutMinutes: operational.sessionTimeoutMinutes ?? 30,
      aiThresholdPercent: operational.aiThresholdPercent ?? 85,
      emergencyTriggers: operational.emergencyTriggers ?? ['Deprem', 'Sel', 'Yangın'],
      failedSuperAdminLogins24h: operational.failedSuperAdminLogins24h ?? 0,
      logArchivePolicy: compliance.logArchivePolicy ?? 'KVKK/GDPR',
      sensitiveDataMasking: compliance.sensitiveDataMasking ?? true,
      autoBackupTime: compliance.autoBackupTime ?? '04:00',
    },
    overview: data.overview || null,
    clusterHealth: data.clusterHealth || null,
    recentLogs: (data.recentLogs || []).map(mapConfigLogEntry),
  };
}

async function fetchSystemSettingsFromApi() {
  const api = await getApi();
  const { data } = await api.get('/system/settings/console', { params: { logLimit: 5 } });
  return mapConsoleSettingsResponse(data);
}

export async function getSuperAdminStats() {
  if (USE_MOCK_API) return mock.mockGetSuperAdminStats();
  const api = await getApi();
  const { data } = await api.get('/issues/super-admin/stats');
  return data;
}

export async function getRecentInfrastructureIssues(limit = 4) {
  if (USE_MOCK_API) {
    const stats = await mock.mockGetSuperAdminStats();
    return stats.recentIssues || [];
  }
  const api = await getApi();
  const { data } = await api.get('/issues/super-admin/recent-issues', { params: { limit } });
  return Array.isArray(data) ? data : [];
}

export async function getDashboardActivityLogs(limit = 4) {
  if (USE_MOCK_API) return mock.mockGetSystemLogs({ limit });
  const api = await getApi();
  const { data } = await api.get('/system-logs', { params: { limit } });
  return Array.isArray(data) ? data : [];
}

export async function getSystemLogs(params = {}) {
  if (USE_MOCK_API) return mock.mockGetSystemLogs(params);
  const api = await getApi();
  const { data } = await api.get('/system-logs', { params });
  return data;
}

export async function getAdmins() {
  if (USE_MOCK_API) return mock.mockGetAdmins();
  const api = await getApi();
  const { data } = await api.get('/users/admins');
  return data;
}

export async function getManagedUsers() {
  if (USE_MOCK_API) return mock.mockGetManagedUsers();
  const api = await getApi();
  const { data } = await api.get('/users/managed');
  return data;
}

export async function getManagedUserById(id) {
  if (USE_MOCK_API) return mock.mockGetManagedUserById(id);
  try {
    const api = await getApi();
    const { data } = await api.get(`/users/super-admin/${id}/profile`);
    return data;
  } catch (err) {
    throwApiError(err, 'Kullanıcı profili yüklenemedi.');
  }
}

export async function promoteToAdmin(id) {
  if (USE_MOCK_API) return mock.mockPromoteToAdmin(id);
  try {
    const api = await getApi();
    const { data } = await api.patch(`/users/managed/${id}/promote-admin`);
    return data;
  } catch (err) {
    throwApiError(err, 'Admin ataması başarısız.');
  }
}

export async function revokeAdmin(id) {
  if (USE_MOCK_API) return mock.mockRevokeAdmin(id);
  try {
    const api = await getApi();
    const { data } = await api.patch(`/users/admins/${id}/revoke-admin`);
    return data;
  } catch (err) {
    throwApiError(err, 'Admin yetkisi kaldırılamadı.');
  }
}

export async function updateManagedAccountStatus(id, accountStatus, suspensionReason = '') {
  if (USE_MOCK_API) return mock.mockUpdateManagedAccountStatus(id, accountStatus, suspensionReason);
  try {
    const api = await getApi();
    const { data } = await api.patch(`/users/managed/${id}/account-status`, {
      accountStatus,
      suspensionReason,
    });
    return data;
  } catch (err) {
    throwApiError(err, 'Hesap durumu güncellenemedi.');
  }
}

export async function updateAdminAccountStatus(id, accountStatus, suspensionReason = '') {
  if (USE_MOCK_API) {
    return mock.mockUpdateManagedAccountStatus(id, accountStatus, suspensionReason);
  }
  try {
    const api = await getApi();
    const { data } = await api.patch(`/users/admins/${id}/account-status`, {
      accountStatus,
      suspensionReason,
    });
    return data;
  } catch (err) {
    throwApiError(err, 'Admin hesap durumu güncellenemedi.');
  }
}

export async function getSystemSettings() {
  if (USE_MOCK_API) return mock.mockGetSystemSettings();
  try {
    return await fetchSystemSettingsFromApi();
  } catch (err) {
    throwApiError(err, 'Sistem ayarları yüklenemedi.');
  }
}

export async function saveSystemSettings(payload) {
  if (USE_MOCK_API) return mock.mockSaveSystemSettings(payload);
  try {
    const api = await getApi();
    await Promise.all([
      api.patch('/system/settings/architecture', {
        syncIntervalSeconds: Number(payload.syncIntervalSeconds) || 5,
        latencyThresholdMs: Number(payload.latencyThresholdMs) || 150,
        loadBalancingStrategy: payload.loadBalancingStrategy || 'round-robin',
        dbOptimizationMode: payload.dbOptimizationMode || 'automatic',
      }),
      api.patch('/system/settings/operational', {
        mfaRequired: payload.mfaRequired,
        sessionTimeoutMinutes: payload.sessionTimeoutMinutes,
        aiThresholdPercent: payload.aiThresholdPercent,
        emergencyTriggers: payload.emergencyTriggers,
      }),
    ]);
    const data = await fetchSystemSettingsFromApi();
    return {
      mesaj: 'Sistem ayarları kaydedildi.',
      settings: data.settings,
    };
  } catch (err) {
    throwApiError(err, 'Sistem ayarları kaydedilemedi.');
  }
}

export async function getSystemOverview() {
  if (USE_MOCK_API) {
    const settings = await mock.mockGetSystemSettings();
    return {
      stats: {
        systemHealth: 92,
        systemHealthLabel: 'İyi',
        activeNodes: 6,
        totalNodes: 7,
        uptimePercent: 99.4,
        uptimeLabel: 'Son 24 saat',
        serverUptime: '3g 12s',
        tlsVersion: '1.3',
        tlsLabel: 'Zorunlu',
      },
      nodes: settings.settings?.clusterNodes?.map((node) => ({
        id: node.id,
        name: node.id,
        region: 'Birincil DC',
        status: node.status === 'healthy' ? 'ONLINE' : node.status === 'warning' ? 'DEGRADED' : 'OFFLINE',
        load: 35,
      })) || [],
    };
  }
  try {
    const api = await getApi();
    const { data } = await api.get('/system/overview');
    return data;
  } catch (err) {
    throwApiError(err, 'Sistem özeti yüklenemedi.');
  }
}

export async function getOperationalSettings() {
  if (USE_MOCK_API) {
    const settings = await mock.mockGetSystemSettings();
    return {
      settings: {
        mfaRequired: settings.settings.mfaRequired,
        sessionTimeoutMinutes: settings.settings.sessionTimeoutMinutes,
        aiThresholdPercent: settings.settings.aiThresholdPercent,
        emergencyTriggers: settings.settings.emergencyTriggers,
        failedSuperAdminLogins24h: settings.settings.failedSuperAdminLogins24h,
      },
      compliance: {
        logArchivePolicy: 'KVKK/GDPR',
        sensitiveDataMasking: true,
        autoBackupTime: '04:00',
      },
    };
  }
  try {
    const api = await getApi();
    const { data } = await api.get('/system/settings/operational');
    return data;
  } catch (err) {
    throwApiError(err, 'Operasyonel ayarlar yüklenemedi.');
  }
}

export async function getConfigLogs() {
  if (USE_MOCK_API) return mock.mockGetConfigLogs();
  const api = await getApi();
  const { data } = await api.get('/system-logs', { params: { limit: 20 } });
  return (data || []).map(mapConfigLogEntry);
}

export async function getArchitectureSettings() {
  if (USE_MOCK_API) return mock.mockGetArchitectureSettings();
  try {
    const api = await getApi();
    const { data } = await api.get('/system/settings/architecture');
    return data;
  } catch (err) {
    throwApiError(err, 'Mimari ayarlar yüklenemedi.');
  }
}

export async function saveArchitectureSettings(payload) {
  if (USE_MOCK_API) return mock.mockSaveArchitectureSettings(payload);
  try {
    const api = await getApi();
    const { data } = await api.patch('/system/settings/architecture', payload);
    return data;
  } catch (err) {
    throwApiError(err, 'Mimari ayarlar kaydedilemedi.');
  }
}

export async function getPortalSettings() {
  if (USE_MOCK_API) return mock.mockGetPortalSettings();
  try {
    const api = await getApi();
    const { data } = await api.get('/system/settings/portal');
    return data;
  } catch (err) {
    throwApiError(err, 'Portal ayarları yüklenemedi.');
  }
}

export async function savePortalSettings(payload) {
  if (USE_MOCK_API) return mock.mockSavePortalSettings(payload);
  try {
    const api = await getApi();
    const { data } = await api.patch('/system/settings/portal', payload);
    return data;
  } catch (err) {
    throwApiError(err, 'Portal ayarları kaydedilemedi.');
  }
}

export async function saveOperationalSettings(payload) {
  if (USE_MOCK_API) return mock.mockSaveSystemSettings(payload);
  try {
    const api = await getApi();
    const { data } = await api.patch('/system/settings/operational', payload);
    return data;
  } catch (err) {
    throwApiError(err, 'Operasyonel ayarlar kaydedilemedi.');
  }
}
