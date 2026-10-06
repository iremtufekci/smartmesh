import { USE_MOCK_API } from '../config/devMode';
import * as mock from '../mocks/mockData';
import { ACTIVE_STATUSES } from '../utils/trackingHelpers';

async function getApi() {
  const { default: api } = await import('./api');
  return api;
}

export async function getMyIssues() {
  if (USE_MOCK_API) return mock.mockGetMyIssues();
  const api = await getApi();
  const { data } = await api.get('/issues/my');
  return data;
}

export async function getMyTrackingIssues() {
  if (USE_MOCK_API) return mock.mockGetMyTrackingIssues();
  const api = await getApi();
  const { data } = await api.get('/issues/my');
  return (Array.isArray(data) ? data : []).filter((issue) =>
    ACTIVE_STATUSES.includes(issue.status),
  );
}

export async function getMyStats() {
  if (USE_MOCK_API) return mock.mockGetMyStats();
  const api = await getApi();
  const { data } = await api.get('/issues/my/stats');
  return data;
}

export async function getPersonnelStats() {
  if (USE_MOCK_API) return mock.mockGetPersonnelStats();
  const api = await getApi();
  const { data } = await api.get('/issues/my/stats');
  return data;
}

export async function getIssues(search = '') {
  if (USE_MOCK_API) return mock.mockGetIssues(search);
  const api = await getApi();
  const params = search.trim() ? { search: search.trim() } : {};
  const { data } = await api.get('/issues', { params });
  return Array.isArray(data) ? data : [];
}

export async function getIssueById(id) {
  if (USE_MOCK_API) return mock.mockGetIssueById(id);
  const api = await getApi();
  const { data } = await api.get(`/issues/${id}`);
  return data;
}

export async function getAdminStats() {
  if (USE_MOCK_API) return mock.mockGetAdminStats();
  const api = await getApi();
  const { data } = await api.get('/issues/admin/stats');
  return {
    pending: Number(data?.pending) || 0,
    inReview: Number(data?.inReview) || 0,
    resolved: Number(data?.resolved) || 0,
    total: Number(data?.total) || 0,
    successRate: Number(data?.successRate) || 0,
    categoryDistribution: Array.isArray(data?.categoryDistribution)
      ? data.categoryDistribution
      : [],
    recentIssues: Array.isArray(data?.recentIssues) ? data.recentIssues : [],
  };
}

export async function getAdminReports(filters = {}) {
  if (USE_MOCK_API) return mock.mockGetAdminReports(filters);
  const api = await getApi();
  const params = {};
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.categoryId && filters.categoryId !== 'all') params.categoryId = filters.categoryId;
  if (filters.aiPriority && filters.aiPriority !== 'any') params.aiPriority = filters.aiPriority;
  if (filters.status && filters.status !== 'all') params.status = filters.status;
  const { data } = await api.get('/issues', { params });
  return Array.isArray(data) ? data : [];
}

export async function assignWorker(issueId, workerId) {
  if (USE_MOCK_API) return mock.mockAssignWorker(issueId, workerId);
  const api = await getApi();
  const { data } = await api.patch(`/issues/${issueId}/assign`, { assignedWorkerId: workerId });
  return data;
}

export async function getPersonnelTasks(workerId) {
  if (USE_MOCK_API) return mock.mockGetPersonnelTasks(workerId);
  const api = await getApi();
  const { data } = await api.get('/issues/my');
  return data;
}

export async function startPersonnelTask(issueId) {
  if (USE_MOCK_API) return mock.mockStartPersonnelTask(issueId);
  const api = await getApi();
  const { data } = await api.patch(`/issues/${issueId}/start`);
  return data;
}

export async function completePersonnelTask(issueId, payload = {}) {
  if (USE_MOCK_API) return mock.mockCompletePersonnelTask(issueId, payload);
  const api = await getApi();

  const resolutionNotes = String(payload.resolutionNotes || payload.note || '').trim();
  const imageUri = payload.imageUri || payload.photoUri;

  const formData = new FormData();
  formData.append('resolutionNotes', resolutionNotes);

  if (imageUri) {
    formData.append('image', {
      uri: imageUri,
      name: guessImageFileName(imageUri),
      type: guessImageMimeType(imageUri),
    });
  }

  const { data } = await api.patch(`/issues/${issueId}/complete`, formData, {
    timeout: 120000,
  });
  return data;
}

export async function getTaskNavigation(issueId, coords) {
  if (USE_MOCK_API) return mock.mockGetTaskNavigation(issueId);
  const api = await getApi();
  const params = {};
  if (coords?.latitude != null && coords?.longitude != null) {
    params.lat = coords.latitude;
    params.lng = coords.longitude;
  }
  const { data } = await api.get(`/issues/${issueId}/navigation`, { params });
  return data;
}

function guessImageMimeType(uri) {
  const lower = String(uri || '').toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

function guessImageFileName(uri) {
  const lower = String(uri || '').toLowerCase();
  if (lower.endsWith('.png')) return 'photo.png';
  if (lower.endsWith('.webp')) return 'photo.webp';
  if (lower.endsWith('.gif')) return 'photo.gif';
  return 'photo.jpg';
}

export async function createIssue(payload) {
  if (USE_MOCK_API) return mock.mockCreateIssue(payload);
  const api = await getApi();
  const formData = new FormData();
  formData.append('image', {
    uri: payload.imageUri,
    name: guessImageFileName(payload.imageUri),
    type: guessImageMimeType(payload.imageUri),
  });
  formData.append('title', payload.title.trim());
  formData.append('description', payload.description.trim());
  formData.append('adressText', payload.adressText.trim());
  formData.append('latitude', String(payload.latitude));
  formData.append('longitude', String(payload.longitude));
  if (payload.categoryId) {
    formData.append('categoryId', String(payload.categoryId));
  }
  const { data } = await api.post('/issues', formData, {
    timeout: 120000,
  });
  return data;
}
