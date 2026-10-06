import { API_BASE_URL } from '../config/api';
import { USE_MOCK_API } from '../config/devMode';

async function getApi() {
  const { default: api } = await import('./api');
  return api;
}

export async function checkBackendHealth() {
  if (USE_MOCK_API) {
    return { ok: true, mock: true, url: API_BASE_URL };
  }

  const api = await getApi();
  const startedAt = Date.now();
  const { data } = await api.get('/health', { timeout: 8000 });
  return {
    ok: Boolean(data?.ok),
    url: API_BASE_URL,
    latencyMs: Date.now() - startedAt,
  };
}
