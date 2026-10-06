import { USE_MOCK_API } from '../config/devMode';
import * as mock from '../mocks/mockData';

async function getApi() {
  const { default: api } = await import('./api');
  return api;
}

export async function login(email, password) {
  if (USE_MOCK_API) return mock.mockLogin(email, password);
  const api = await getApi();
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function getProfile(cachedUser) {
  if (USE_MOCK_API) return mock.mockGetProfile(cachedUser);
  const api = await getApi();
  const { data } = await api.get('/auth/me');
  return data;
}

export async function register(payload) {
  const api = await getApi();
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function testLoginByRole(role) {
  if (USE_MOCK_API) return mock.mockLoginByRole(role);
  const api = await getApi();
  const { data } = await api.post(`/auth/test-login/${role}`, {});
  const user = data.user || {
    name: data.fullName,
    email: data.email,
    role: data.role,
  };
  return { token: data.token, user };
}
