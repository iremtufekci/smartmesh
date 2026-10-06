import { USE_MOCK_API } from '../config/devMode';
import * as mock from '../mocks/mockData';

async function getApi() {
  const { default: api } = await import('./api');
  return api;
}

export async function getNotifications(limit = 30) {
  if (USE_MOCK_API) return mock.mockGetNotifications();
  const api = await getApi();
  const { data } = await api.get('/notifications', { params: { limit } });
  return Array.isArray(data) ? data : [];
}

export async function getUnreadCount() {
  if (USE_MOCK_API) return mock.mockGetUnreadNotificationCount();
  const api = await getApi();
  const { data } = await api.get('/notifications/unread-count');
  return Number(data?.count) || 0;
}

export async function markAsRead(notificationId) {
  if (USE_MOCK_API) return mock.mockMarkNotificationRead(notificationId);
  const api = await getApi();
  const { data } = await api.patch(`/notifications/${notificationId}/read`);
  return data;
}

export async function markAllAsRead() {
  if (USE_MOCK_API) return mock.mockMarkAllNotificationsRead();
  const api = await getApi();
  const { data } = await api.patch('/notifications/read-all');
  return data;
}
