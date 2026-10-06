import { USE_MOCK_API } from '../config/devMode';
import * as mock from '../mocks/mockData';

async function getApi() {
  const { default: api } = await import('./api');
  return api;
}

export async function updateMyProfile(payload) {
  if (USE_MOCK_API) return mock.mockUpdateMyProfile(payload);
  const api = await getApi();
  const { data } = await api.patch('/users/me/profile', payload);
  return data;
}

export async function changeMyPassword(payload) {
  if (USE_MOCK_API) return mock.mockChangeMyPassword(payload);
  const api = await getApi();
  const { data } = await api.patch('/users/me/password', payload);
  return data;
}

export async function deactivateMyAccount() {
  if (USE_MOCK_API) return mock.mockDeactivateMyAccount();
  const api = await getApi();
  const { data } = await api.patch('/users/me/deactivate');
  return data;
}
