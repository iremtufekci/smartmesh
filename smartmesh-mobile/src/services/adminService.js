import { USE_MOCK_API } from '../config/devMode';
import { normalizeWorkers } from '../utils/adminPersonnelHelpers';
import * as mock from '../mocks/mockData';
async function getApi() {
  const { default: api } = await import('./api');
  return api;
}

export async function getWorkers() {
  if (USE_MOCK_API) return mock.mockGetWorkers();
  const api = await getApi();
  const { data } = await api.get('/users/workers');
  return normalizeWorkers(Array.isArray(data) ? data : []);
}

export async function getCategories() {
  if (USE_MOCK_API) return mock.mockGetCategories();
  const api = await getApi();
  const { data } = await api.get('/categories');
  return Array.isArray(data) ? data : [];
}

export async function getWorkerById(id) {
  if (USE_MOCK_API) return mock.mockGetWorkerById(id);
  const api = await getApi();
  const { data } = await api.get(`/users/${id}`);
  return data;
}

export async function getWorkerIssues(workerId) {
  if (USE_MOCK_API) return mock.mockGetWorkerIssues(workerId);
  const api = await getApi();
  const { data } = await api.get('/issues', { params: { assignedWorkerId: workerId } });
  return Array.isArray(data) ? data : [];
}

export async function getWorkerProfile(workerId) {
  const [workers, issues] = await Promise.all([
    getWorkers(),
    getWorkerIssues(workerId),
  ]);

  let worker = workers.find((item) => String(item.id) === String(workerId));

  if (!worker) {
    const user = await getWorkerById(workerId);
    if (!user || user.role !== 'worker') {
      return { worker: null, issues };
    }

    const activeTasks = issues.filter((issue) =>
      ['assigned', 'in_progress'].includes(issue.status),
    ).length;
    const inProgressTasks = issues.filter((issue) => issue.status === 'in_progress').length;

    worker = {
      ...user,
      activeTasks,
      inProgressTasks,
      status: user.workerStatus || 'available',
    };
  }

  return { worker, issues };
}
