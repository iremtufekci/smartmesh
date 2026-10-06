import { ROLES } from '../constants/roles';
import { pickRandomItems } from '../utils/issueHelpers';

const MOCK_USERS = {
  [ROLES.CITIZEN]: {
    id: 2,
    name: 'İrem Tüfekçi',
    email: 'tufekcirem9@gmail.com',
    phone: '05533490218',
    role: ROLES.CITIZEN,
  },
  [ROLES.WORKER]: {
    id: 5,
    name: 'ahmet t',
    email: 'tufekcirem90@gmail.com',
    phone: '05533490220',
    tcNo: '12345678905',
    accountStatus: 'active',
    workerStatus: 'available',
    publicId: '4892A',
    createdAt: '2026-08-05T12:00:00.000Z',
    role: ROLES.WORKER,
  },
  [ROLES.ADMIN]: {
    id: 4,
    name: 'ahmet ahmet',
    email: 'admin@belediye.gov.tr',
    role: ROLES.ADMIN,
    createdAt: '2026-08-05T12:28:00.000Z',
    updatedAt: '2026-08-07T10:35:00.000Z',
  },
  [ROLES.SUPER_ADMIN]: {
    id: 6,
    name: 'Super Admin',
    email: 'superadmin@ornek.com',
    role: ROLES.SUPER_ADMIN,
  },
};

const MOCK_ISSUE_TEMPLATES = [
  {
    title: 'Sokak lambası yanmıyor',
    description: 'Mahalle girişindeki sokak lambası birkaç gündür çalışmıyor.',
    status: 'pending',
    adressText: 'Atatürk Mah. 123. Sok. No:5, Kadıköy / İstanbul',
    categoryId: 1,
    Category: { name: 'Elektrik' },
  },
  {
    title: 'Su borusu patlağı',
    description: 'Kaldırımda su birikintisi var, boru patlamış olabilir.',
    status: 'pending',
    adressText: 'Cumhuriyet Cad. 45, Beşiktaş / İstanbul',
    categoryId: 2,
    Category: { name: 'Su & Kanalizasyon' },
  },
  {
    title: 'Park aydınlatması arızalı',
    description: 'Çocuk parkındaki aydınlatma direkleri yanmıyor.',
    status: 'in_progress',
    adressText: 'Yeşil Park Sok. No:12, Üsküdar / İstanbul',
    categoryId: 3,
    Category: { name: 'Park & Bahçe' },
  },
  {
    title: 'Yol çukuru',
    description: 'Ana cadde üzerinde derin çukur oluştu.',
    status: 'assigned',
    adressText: 'İnönü Cad. 78, Şişli / İstanbul',
    categoryId: 4,
    Category: { name: 'Yol' },
  },
  {
    title: 'Çöp konteyneri dolu',
    description: 'Konteyner taşıyor, toplanması gerekiyor.',
    status: 'resolved',
    adressText: 'Barbaros Bulvarı No:22, Ataşehir / İstanbul',
    categoryId: 5,
    Category: { name: 'Temizlik' },
  },
];

const MOCK_ISSUES = Array.from({ length: 27 }, (_, index) => {
  const id = 27 - index;
  const template = MOCK_ISSUE_TEMPLATES[index % MOCK_ISSUE_TEMPLATES.length];
  const created = new Date(Date.now() - (index + 1) * 86400000);
  return {
    id,
    ...template,
    description: template.description || 'Vatandaş bildirimi açıklaması.',
    photoUrl: null,
    aiPriority: index % 3 === 0 ? 'high' : index % 2 === 0 ? 'medium' : 'low',
    createdAt: created.toISOString(),
    updatedAt: new Date(created.getTime() + 3600000).toISOString(),
    latitude: 41.349831 + index * 0.001,
    longitude: 36.235311 + index * 0.001,
    location: {
      coordinates: [36.235311 + index * 0.001, 41.349831 + index * 0.001],
    },
  };
});

MOCK_ISSUES[0].title = 'ewrew';
MOCK_ISSUES[0].status = 'pending';
MOCK_ISSUES[0].adressText =
  'Samsun, Atakum, Çatalçam, 55200 Atakum/Samsun, Türkiye, 55200 Atakum/Samsun, Türkiye';
MOCK_ISSUES[0].Category = { name: 'Kategorisiz' };

MOCK_ISSUES[1].title = 'vcxxcy';
MOCK_ISSUES[1].status = 'pending';
MOCK_ISSUES[1].adressText =
  'Samsun, Atakum, Çatalçam, 55200 Atakum/Samsun, Türkiye, 55200 Atakum/Samsun, Türkiye';
MOCK_ISSUES[1].Category = { name: 'Kategorisiz' };

const showcase = MOCK_ISSUES.find((i) => i.id === 27) || MOCK_ISSUES[0];
showcase.title = 'Su Şebekesi Arızası';
showcase.status = 'pending';
showcase.aiPriority = 'high';
showcase.adressText = 'Kadıköy, İstanbul - Ana Şebeke Hattı';
showcase.Category = { name: 'Su & Kanalizasyon' };

const showcase2 = MOCK_ISSUES.find((i) => i.id === 26) || MOCK_ISSUES[1];
showcase2.title = 'Elektrik Direği Devrilmesi';
showcase2.status = 'pending';
showcase2.aiPriority = 'medium';
showcase2.adressText = 'Beşiktaş, İstanbul - Barbaros Bulvarı';
showcase2.Category = { name: 'Su & Kanalizasyon' };

const showcase3 = MOCK_ISSUES.find((i) => i.id === 25);
if (showcase3) {
  showcase3.title = 'Park Bakım Talebi';
  showcase3.status = 'pending';
  showcase3.aiPriority = 'low';
  showcase3.adressText = 'Atakum, Samsun - Yeşil Alan';
  showcase3.Category = { name: 'Park & Bahçe' };
}

const issue13 = MOCK_ISSUES.find((i) => i.id === 13);
if (issue13) {
  issue13.title = 'Altyapı Arıza Bildirimi';
  issue13.status = 'pending';
  issue13.adressText = '41.0082° N, 28.9784° E';
  issue13.latitude = 41.0082;
  issue13.longitude = 28.9784;
  issue13.location = { coordinates: [28.9784, 41.0082] };
  issue13.aiPriority = 'high';
}

const MOCK_WORKERS = [
  {
    id: 5,
    name: 'ahmet t',
    email: 'tufekcirem90@gmail.com',
    status: 'busy',
    activeTasks: 1,
    inProgressTasks: 1,
    createdAt: '2026-08-05T12:30:00.000Z',
  },
  {
    id: 2,
    name: 'Mehmet Kaya',
    email: 'mehmet.kaya@ornek.com',
    status: 'available',
    activeTasks: 0,
    inProgressTasks: 0,
    createdAt: '2026-06-12T09:00:00.000Z',
  },
  {
    id: 3,
    name: 'Zeynep Y.',
    email: 'zeynep.y@ornek.com',
    status: 'available',
    activeTasks: 0,
    inProgressTasks: 0,
    createdAt: '2026-07-01T10:15:00.000Z',
  },
  {
    id: 4,
    name: 'Can Demir',
    email: 'can.demir@ornek.com',
    status: 'available',
    activeTasks: 1,
    inProgressTasks: 0,
    createdAt: '2026-07-20T08:45:00.000Z',
  },
];

const MOCK_CATEGORIES = [
  { id: 1, name: 'Elektrik' },
  { id: 2, name: 'Su & Kanalizasyon' },
  { id: 3, name: 'Park & Bahçe' },
  { id: 4, name: 'Yol & Kaldırım' },
  { id: 5, name: 'Temizlik' },
];
MOCK_ISSUES[1].Category = { name: 'Kategorisiz' };

const ahmetTask = MOCK_ISSUES.find((i) => i.id === 1);
if (ahmetTask) {
  ahmetTask.title = 'su borusu';
  ahmetTask.status = 'resolved';
  ahmetTask.aiPriority = 'medium';
  ahmetTask.adressText = 'Samsun, Atakum, Mimarsinan Mahallesi, 1, No: 1';
  ahmetTask.assignedWorkerId = 5;
  ahmetTask.assignedWorker = {
    id: 5,
    name: 'ahmet t',
    email: 'tufekcirem90@gmail.com',
  };
  ahmetTask.Category = { name: 'Genel' };
  ahmetTask.citizen = { name: 'İrem Tüfekçi', phone: '05533490218' };
}

const task27 = MOCK_ISSUES.find((i) => i.id === 27);
if (task27) {
  task27.title = 'ewrew';
  task27.description = 'fsdsdf';
  task27.status = 'assigned';
  task27.aiPriority = 'high';
  task27.adressText = 'Samsun, Atakum, Çatalçam, Çetinkaya Caddesi, No: 2';
  task27.latitude = 41.412136;
  task27.longitude = 36.178614;
  task27.location = { coordinates: [36.178614, 41.412136] };
  task27.assignedWorkerId = 5;
  task27.assignedWorker = {
    id: 5,
    name: 'ahmet t',
    email: 'tufekcirem90@gmail.com',
  };
  task27.Category = { name: 'Elektrik' };
  task27.citizen = { name: 'İrem Tüfekçi', phone: '05533490218' };
}

export const MOCK_STATS = {
  total: 27,
  urgent: 10,
  ongoing: 27,
  completed: 0,
};

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

export async function mockLogin(email, password) {
  await delay();
  const normalized = String(email || '').trim().toLowerCase();
  const user =
    Object.values(MOCK_USERS).find((u) => u.email === normalized) || MOCK_USERS[ROLES.CITIZEN];
  return {
    token: `mock-token-${user.role}`,
    user,
  };
}

export async function mockLoginByRole(role) {
  await delay(300);
  const user = MOCK_USERS[role] || MOCK_USERS[ROLES.CITIZEN];
  return {
    token: `mock-token-${user.role}`,
    user,
  };
}

export async function mockGetProfile(userFromCache) {
  await delay(200);
  if (userFromCache) return { user: userFromCache };
  return { user: MOCK_USERS[ROLES.CITIZEN] };
}

let MOCK_CITIZEN_PROFILE = { ...MOCK_USERS[ROLES.CITIZEN] };

export async function mockUpdateMyProfile(payload) {
  await delay(500);
  MOCK_CITIZEN_PROFILE = {
    ...MOCK_CITIZEN_PROFILE,
    name: String(payload.name || MOCK_CITIZEN_PROFILE.name).trim(),
    email: String(payload.email || MOCK_CITIZEN_PROFILE.email).trim(),
    phone: payload.phone ? String(payload.phone).trim() : MOCK_CITIZEN_PROFILE.phone,
  };
  MOCK_USERS[ROLES.CITIZEN] = { ...MOCK_CITIZEN_PROFILE };
  return { mesaj: 'Profil güncellendi.', user: { ...MOCK_CITIZEN_PROFILE } };
}

export async function mockChangeMyPassword({ currentPassword, newPassword }) {
  await delay(500);
  if (!currentPassword || !newPassword) {
    throw Object.assign(new Error('Mevcut ve yeni şifre zorunludur.'), { response: { data: { error: 'Mevcut ve yeni şifre zorunludur.' } } });
  }
  if (String(newPassword).length < 6) {
    throw Object.assign(new Error('Yeni şifre en az 6 karakter olmalıdır.'), { response: { data: { error: 'Yeni şifre en az 6 karakter olmalıdır.' } } });
  }
  return { mesaj: 'Şifre başarıyla güncellendi.' };
}

export async function mockDeactivateMyAccount() {
  await delay(500);
  return { mesaj: 'Hesabınız devre dışı bırakıldı.' };
}

export async function mockRegister(payload = {}) {
  await delay(600);
  const role = payload.role === 'worker' ? 'worker' : 'citizen';
  return {
    mesaj: `Kayıt başarılı! (Mock mod — ${role === 'worker' ? 'personel' : 'vatandaş'})`,
    user: { role },
  };
}

export async function mockGetMyStats() {
  await delay(300);
  return { ...MOCK_STATS };
}

export async function mockGetPersonnelStats() {
  await delay(350);
  const tasks = MOCK_ISSUES.filter((i) => i.assignedWorkerId === 5);
  const active = tasks.filter((i) => i.status !== 'resolved').length;
  const completed = tasks.filter((i) => i.status === 'resolved').length;
  return {
    assigned: active,
    completed,
    highPriority: tasks.filter((i) => i.aiPriority === 'high' && i.status !== 'resolved').length,
    completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    assignedTrend: -1,
  };
}

export async function mockGetPersonnelTasks(workerId = 5) {
  await delay(400);
  return MOCK_ISSUES.filter((issue) => String(issue.assignedWorkerId) === String(workerId));
}

export async function mockStartPersonnelTask(issueId) {
  await delay(400);
  const issue = MOCK_ISSUES.find((i) => String(i.id) === String(issueId));
  if (!issue) throw new Error('Görev bulunamadı');
  issue.status = 'in_progress';
  issue.updatedAt = new Date().toISOString();
  return issue;
}

export async function mockCompletePersonnelTask(issueId, payload = {}) {
  await delay(600);
  const issue = MOCK_ISSUES.find((i) => String(i.id) === String(issueId));
  if (!issue) throw new Error('Görev bulunamadı');
  issue.status = 'resolved';
  issue.resolutionNotes = String(payload.resolutionNotes || payload.note || '').trim();
  issue.resolutionPhotoUrl = payload.imageUri ? '/uploads/mock-resolution.jpg' : issue.resolutionPhotoUrl;
  issue.updatedAt = new Date().toISOString();
  return { mesaj: 'Görev tamamlandı.', issue };
}

export async function mockGetTaskNavigation(issueId) {
  await delay(500);
  const issue = MOCK_ISSUES.find((i) => String(i.id) === String(issueId)) || MOCK_ISSUES[0];
  const issueLat = issue.latitude || 41.412136;
  const issueLng = issue.longitude || 36.178614;
  const workerLat = 41.349831;
  const workerLng = 36.235311;

  return {
    issue: {
      id: issue.id,
      latitude: issueLat,
      longitude: issueLng,
      adressText: issue.adressText,
    },
    worker: {
      latitude: workerLat,
      longitude: workerLng,
    },
    postgis: {
      distanceMeters: 12900,
      straightLine: {
        type: 'LineString',
        coordinates: [
          [workerLng, workerLat],
          [issueLng, issueLat],
        ],
      },
    },
    route: {
      distanceMeters: 13600,
      durationMinutes: 28,
      source: 'pgrouting',
      geometry: {
        type: 'LineString',
        coordinates: [
          [workerLng, workerLat],
          [(workerLng + issueLng) / 2, (workerLat + issueLat) / 2],
          [issueLng, issueLat],
        ],
      },
    },
    pgRoutingOsmLoaded: true,
    routeNote:
      'Rota PostGIS pgRouting ile OpenStreetMap sokak verisi üzerinden hesaplandı.',
  };
}

export async function mockGetIssues(search = '') {
  await delay(400);
  const q = search.trim().toLowerCase();
  let list = [...MOCK_ISSUES];
  if (q) {
    list = MOCK_ISSUES.filter(
      (issue) =>
        issue.title.toLowerCase().includes(q) ||
        issue.adressText.toLowerCase().includes(q) ||
        issue.Category?.name?.toLowerCase().includes(q),
    );
    return list;
  }
  return pickRandomItems(list, 10);
}

export async function mockGetMyIssues() {
  await delay(400);
  return [...MOCK_ISSUES];
}

export async function mockGetMyTrackingIssues() {
  await delay(400);
  return MOCK_ISSUES.filter((issue) =>
    ['pending', 'assigned', 'in_progress'].includes(issue.status),
  );
}

export async function mockGetIssueById(id) {
  await delay(300);
  return MOCK_ISSUES.find((issue) => String(issue.id) === String(id)) || MOCK_ISSUES[0];
}

export async function mockCreateIssue(payload) {
  await delay(800);
  return {
    mesaj: 'Arıza başarıyla oluşturuldu!',
    issue: {
      id: Date.now(),
      title: payload.title,
      description: payload.description,
      adressText: payload.adressText,
      status: 'pending',
      aiCategory: 'Elektrik',
      aiPriority: 'medium',
    },
    smartMeshAi: {
      source: 'SmartMesh AI',
      category: 'Elektrik',
      priority: 'medium',
      priorityLabel: 'Orta',
    },
  };
}

export async function mockGetAdminStats() {
  await delay(400);

  const categoryDistribution = [
    { name: 'Temizlik', count: 7, percent: 26 },
    { name: 'Kategorisiz', count: 7, percent: 26 },
    { name: 'Su & Kanalizasyon', count: 5, percent: 19 },
    { name: 'Yol & Kaldırım', count: 4, percent: 15 },
    { name: 'Elektrik', count: 3, percent: 11 },
    { name: 'Park & Bahçe', count: 1, percent: 4 },
  ];

  return {
    pending: 26,
    inReview: 1,
    resolved: 0,
    total: 27,
    successRate: 0,
    categoryDistribution,
    recentIssues: [...MOCK_ISSUES].slice(0, 4),
  };
}

export async function mockGetCategories() {
  await delay(200);
  return [...MOCK_CATEGORIES];
}

export async function mockGetAdminReports(filters = {}) {
  await delay(400);
  const { search = '', categoryId, aiPriority, status } = filters;

  let list = MOCK_ISSUES.filter((issue) =>
    ['pending', 'assigned', 'in_progress'].includes(issue.status),
  );

  if (categoryId && categoryId !== 'all') {
    list = list.filter((issue) => String(issue.categoryId) === String(categoryId));
  }
  if (aiPriority && aiPriority !== 'any') {
    list = list.filter((issue) => issue.aiPriority === aiPriority);
  }
  if (status && status !== 'all') {
    list = list.filter((issue) => issue.status === status);
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (issue) =>
        issue.title.toLowerCase().includes(q) ||
        issue.adressText.toLowerCase().includes(q) ||
        issue.Category?.name?.toLowerCase().includes(q),
    );
  }

  return list.slice(0, 12);
}

export async function mockGetWorkers() {
  await delay(300);
  return [...MOCK_WORKERS];
}

export async function mockGetWorkerById(id) {
  await delay(250);
  return MOCK_WORKERS.find((w) => String(w.id) === String(id)) || null;
}

export async function mockGetWorkerIssues(workerId) {
  await delay(350);
  return MOCK_ISSUES.filter(
    (issue) => String(issue.assignedWorkerId) === String(workerId),
  );
}

export async function mockAssignWorker(issueId, workerId) {
  await delay(600);
  const issue = MOCK_ISSUES.find((i) => String(i.id) === String(issueId));
  const worker = MOCK_WORKERS.find((w) => w.id === workerId);
  if (!issue || !worker) throw new Error('Atama yapılamadı');
  if (worker.status === 'busy') throw new Error('Meşgul personele atama yapılamaz');

  issue.status = 'assigned';
  issue.assignedWorkerId = worker.id;
  issue.assignedWorker = { id: worker.id, name: worker.name, email: worker.email };
  worker.activeTasks += 1;

  return issue;
}

const MOCK_SYSTEM_LOGS = [
  {
    id: 1,
    level: 'info',
    message: 'Süper Admin (super_admin) sisteme giriş yaptı.',
    ipAddress: '::1',
    createdAt: new Date(Date.now() - 30000).toISOString(),
  },
  {
    id: 2,
    level: 'info',
    message: 'ahmet t (worker) sisteme giriş yaptı.',
    ipAddress: '::1',
    createdAt: new Date(Date.now() - 7 * 60000).toISOString(),
  },
  {
    id: 3,
    level: 'info',
    message: 'SM-27 bildirimi ahmet t personeline ahmet ahmet tarafından atandı.',
    ipAddress: null,
    createdAt: new Date(Date.now() - 7 * 60000).toISOString(),
  },
  {
    id: 4,
    level: 'error',
    message: 'Connection timeout. Database is not responding.',
    ipAddress: null,
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
  },
  {
    id: 5,
    level: 'warning',
    message: 'NODE_C yüksek gecikme eşiğini aştı.',
    ipAddress: null,
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
  },
];

function detectMockLogModule(message = '') {
  const text = message.toLowerCase();
  if (['giriş', 'şifre', 'askı', 'kimlik', 'oturum'].some((term) => text.includes(term))) return 'auth';
  if (['bildirim', 'personel', 'atandı', 'çözüldü', 'sm-'].some((term) => text.includes(term))) return 'field_ops';
  if (['veritabanı', 'database', 'replika', 'sorgu', 'connection timeout'].some((term) => text.includes(term))) {
    return 'database';
  }
  return 'sys';
}

export async function mockGetSystemLogs(params = {}) {
  await delay(300);
  const { limit, dateFrom, module, level, search } = params;

  let logs = [...MOCK_SYSTEM_LOGS];

  if (dateFrom) {
    const from = new Date(dateFrom).getTime();
    logs = logs.filter((log) => new Date(log.createdAt).getTime() >= from);
  }
  if (module && module !== 'all') {
    logs = logs.filter((log) => detectMockLogModule(log.message) === module);
  }
  if (level) {
    logs = logs.filter((log) => log.level === level);
  }
  if (search) {
    const q = search.toLowerCase();
    logs = logs.filter((log) => log.message.toLowerCase().includes(q));
  }

  logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (limit) {
    return logs.slice(0, limit);
  }
  return logs;
}

export async function mockGetSuperAdminStats() {
  await delay(400);

  const pending = MOCK_ISSUES.filter((i) => i.status === 'pending').length;
  const urgentAlerts = MOCK_ISSUES.filter(
    (i) => i.aiPriority === 'high' && i.status !== 'resolved',
  ).length;
  const resolved = MOCK_ISSUES.filter((i) => i.status === 'resolved').length;
  const inReview = MOCK_ISSUES.filter((i) =>
    ['assigned', 'in_progress'].includes(i.status),
  ).length;

  return {
    urgentAlerts: urgentAlerts || 10,
    pending: pending || 25,
    systemHealth: 4,
    fieldTeams: { total: 1, available: 1, busy: 0 },
    pendingTasks: pending || 26,
    inReview: inReview || 1,
    users: { total: 6, admins: 1, citizens: 3, workers: 1 },
    totalIssues: MOCK_ISSUES.length,
    resolved: resolved || 1,
    recentIssues: [...MOCK_ISSUES]
      .sort((a, b) => b.id - a.id)
      .slice(0, 4),
  };
}

const ONLINE_WINDOW_MS = 30 * 60 * 1000;

function isUserOnline(lastLoginAt) {
  if (!lastLoginAt) return false;
  return Date.now() - new Date(lastLoginAt).getTime() <= ONLINE_WINDOW_MS;
}

function withOnlineFlag(user) {
  return { ...user, isOnline: isUserOnline(user.lastLoginAt) };
}

let MOCK_ADMIN_STORE = [
  {
    id: 4,
    name: 'ahmet ahmet',
    email: 'admin@belediye.gov.tr',
    role: 'admin',
    accountStatus: 'active',
    lastLoginAt: new Date(Date.now() - 5 * 60000).toISOString(),
    createdAt: '2026-08-05T12:28:00.000Z',
    suspensionReason: null,
  },
];

let MOCK_WORKER_STORE = [
  {
    id: 5,
    name: 'ahmet t',
    email: 'tufekcirem90@gmail.com',
    role: 'worker',
    workerStatus: 'available',
    activeTasks: 1,
    accountStatus: 'active',
    lastLoginAt: new Date(Date.now() - 2 * 60000).toISOString(),
    createdAt: '2026-08-05T15:30:00.000Z',
    suspensionReason: null,
  },
  {
    id: 6,
    name: 'Mehmet Y.',
    email: 'mehmet@example.com',
    role: 'worker',
    workerStatus: 'available',
    activeTasks: 0,
    accountStatus: 'active',
    lastLoginAt: new Date(Date.now() - 3 * 60 * 60000).toISOString(),
    createdAt: '2026-06-12T09:00:00.000Z',
    suspensionReason: null,
  },
];

let MOCK_CITIZEN_STORE = [
  {
    id: 2,
    name: 'İrem Tüfekçi',
    email: 'tufekcirem9@gmail.com',
    role: 'citizen',
    reportCount: 5,
    accountStatus: 'active',
    lastLoginAt: new Date(Date.now() - 60 * 60000).toISOString(),
    createdAt: '2026-07-01T10:00:00.000Z',
    suspensionReason: null,
  },
  {
    id: 7,
    name: 'ahmet yılmaz',
    email: 'ahmet.yilmaz@ornek.com',
    role: 'citizen',
    reportCount: 2,
    accountStatus: 'active',
    lastLoginAt: null,
    createdAt: '2026-07-15T10:00:00.000Z',
    suspensionReason: null,
  },
];

function buildAdminStats() {
  const admins = MOCK_ADMIN_STORE.map(withOnlineFlag);
  const online = admins.filter((admin) => admin.isOnline).length;
  return {
    stats: { total: admins.length, online, suspended: admins.filter((a) => a.accountStatus === 'suspended').length },
    admins,
  };
}

function buildManagedStats() {
  const workers = MOCK_WORKER_STORE.map(withOnlineFlag);
  const citizens = MOCK_CITIZEN_STORE.map(withOnlineFlag);
  return {
    stats: {
      workers: {
        total: workers.length,
        online: workers.filter((user) => user.isOnline).length,
        suspended: workers.filter((user) => user.accountStatus === 'suspended').length,
      },
      citizens: {
        total: citizens.length,
        online: citizens.filter((user) => user.isOnline).length,
        suspended: citizens.filter((user) => user.accountStatus === 'suspended').length,
      },
    },
    workers,
    citizens,
  };
}

export async function mockGetAdmins() {
  await delay(350);
  return buildAdminStats();
}

export async function mockGetManagedUsers() {
  await delay(350);
  return buildManagedStats();
}

export async function mockGetManagedUserById(id) {
  await delay(250);
  const numericId = Number(id);
  const worker = MOCK_WORKER_STORE.find((user) => user.id === numericId);
  if (worker) return { ...worker, isOnline: isUserOnline(worker.lastLoginAt) };
  const citizen = MOCK_CITIZEN_STORE.find((user) => user.id === numericId);
  if (citizen) return { ...citizen, isOnline: isUserOnline(citizen.lastLoginAt) };
  const admin = MOCK_ADMIN_STORE.find((user) => user.id === numericId);
  if (admin) return { ...admin, isOnline: isUserOnline(admin.lastLoginAt) };
  throw new Error('Kullanıcı bulunamadı');
}

export async function mockPromoteToAdmin(id) {
  await delay(500);
  const numericId = Number(id);
  let user =
    MOCK_WORKER_STORE.find((item) => item.id === numericId) ||
    MOCK_CITIZEN_STORE.find((item) => item.id === numericId);
  if (!user) throw new Error('Kullanıcı bulunamadı');

  MOCK_WORKER_STORE = MOCK_WORKER_STORE.filter((item) => item.id !== numericId);
  MOCK_CITIZEN_STORE = MOCK_CITIZEN_STORE.filter((item) => item.id !== numericId);

  const adminUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: 'admin',
    accountStatus: 'active',
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    suspensionReason: null,
  };
  MOCK_ADMIN_STORE.push(adminUser);

  return {
    mesaj: `${user.name} admin olarak atandı.`,
    user: withOnlineFlag(adminUser),
  };
}

export async function mockRevokeAdmin(id) {
  await delay(500);
  const numericId = Number(id);
  const admin = MOCK_ADMIN_STORE.find((item) => item.id === numericId);
  if (!admin) throw new Error('Admin bulunamadı');

  MOCK_ADMIN_STORE = MOCK_ADMIN_STORE.filter((item) => item.id !== numericId);

  const citizenUser = {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: 'citizen',
    reportCount: 0,
    accountStatus: 'active',
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
    suspensionReason: null,
  };
  MOCK_CITIZEN_STORE.push(citizenUser);

  return {
    mesaj: `${admin.name} vatandaş yapıldı.`,
    user: withOnlineFlag(citizenUser),
  };
}

export async function mockUpdateManagedAccountStatus(id, accountStatus, suspensionReason = '') {
  await delay(500);
  const numericId = Number(id);
  const store = MOCK_WORKER_STORE.find((item) => item.id === numericId)
    ? MOCK_WORKER_STORE
    : MOCK_CITIZEN_STORE;
  const index = store.findIndex((item) => item.id === numericId);
  if (index === -1) throw new Error('Kullanıcı bulunamadı');

  store[index] = {
    ...store[index],
    accountStatus,
    suspensionReason: accountStatus === 'suspended' ? suspensionReason : null,
  };

  return {
    mesaj: accountStatus === 'suspended' ? 'Hesap askıya alındı.' : 'Hesap tekrar aktifleştirildi.',
    user: withOnlineFlag(store[index]),
  };
}

const DEFAULT_SYSTEM_SETTINGS = {
  syncIntervalSeconds: 5,
  latencyThresholdMs: 250,
  loadBalancingStrategy: 'round-robin',
  dbOptimizationMode: 'automatic',
  clusterNodes: [
    { id: 'NODE_A', status: 'healthy' },
    { id: 'NODE_B', status: 'healthy' },
    { id: 'NODE_C', status: 'warning' },
  ],
  mfaRequired: true,
  sessionTimeoutMinutes: 30,
  aiThresholdPercent: 85,
  emergencyTriggers: ['Deprem', 'Sel', 'Yangın'],
  failedSuperAdminLogins24h: 3,
  logArchivePolicy: 'KVKK/GDPR',
  sensitiveDataMasking: true,
  autoBackupTime: '04:00',
};

let MOCK_SYSTEM_SETTINGS = { ...DEFAULT_SYSTEM_SETTINGS };

const MOCK_CONFIG_LOGS = [
  {
    id: 1,
    timestamp: '2023-10-27 14:32:01',
    actor: 'USR_992',
    action: 'CONF_UPDATE_MFA',
    status: 'SUCCESS',
  },
  {
    id: 2,
    timestamp: '2023-10-27 13:15:44',
    actor: 'SYS_AUTO',
    action: 'LATENCY_SPIKE_NODE_C',
    status: 'WARNING',
  },
  {
    id: 3,
    timestamp: '2023-10-27 09:00:00',
    actor: 'SYS_CRON',
    action: 'DB_BACKUP_COMPLETE',
    status: 'SUCCESS',
  },
];

export async function mockGetSystemSettings() {
  await delay(300);
  return {
    settings: {
      ...MOCK_SYSTEM_SETTINGS,
      clusterNodes: MOCK_SYSTEM_SETTINGS.clusterNodes.map((node) => ({ ...node })),
      emergencyTriggers: [...MOCK_SYSTEM_SETTINGS.emergencyTriggers],
    },
    overview: {
      stats: {
        systemHealth: 92,
        systemHealthLabel: 'İyi',
        activeNodes: 6,
        totalNodes: 7,
        uptimePercent: 99.4,
        uptimeLabel: 'Son 24 saat',
      },
    },
    recentLogs: [...MOCK_CONFIG_LOGS],
  };
}

export async function mockSaveSystemSettings(payload) {
  await delay(500);
  MOCK_SYSTEM_SETTINGS = {
    ...MOCK_SYSTEM_SETTINGS,
    ...payload,
  };
  MOCK_CONFIG_LOGS.unshift({
    id: Date.now(),
    timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
    actor: 'USR_992',
    action: 'CONF_UPDATE_SYSTEM',
    status: 'SUCCESS',
  });
  return {
    mesaj: 'Sistem ayarları kaydedildi.',
    settings: { ...MOCK_SYSTEM_SETTINGS },
  };
}

export async function mockGetConfigLogs() {
  await delay(300);
  return [...MOCK_CONFIG_LOGS];
}

let MOCK_ARCHITECTURE_SETTINGS = {
  syncIntervalSeconds: 5,
  latencyThresholdMs: 150,
  loadBalancingStrategy: 'round-robin',
  dbOptimizationMode: 'automatic',
};

let MOCK_PORTAL_SETTINGS = {
  appTitle: 'SmartMesh Municipal Infrast',
  themeColors: ['#1e3a8a', '#2563eb', '#0f172a'],
  logoUrl: null,
};

const MOCK_CLUSTER_HEALTH = {
  mainHubStatus: 'offline',
  mainHubLabel: 'PASİF',
  dbOptimizationLabel: 'OTOMATİK',
};

export async function mockGetArchitectureSettings() {
  await delay(300);
  return {
    settings: { ...MOCK_ARCHITECTURE_SETTINGS },
    clusterHealth: { ...MOCK_CLUSTER_HEALTH },
  };
}

export async function mockSaveArchitectureSettings(payload) {
  await delay(500);
  MOCK_ARCHITECTURE_SETTINGS = {
    ...MOCK_ARCHITECTURE_SETTINGS,
    ...payload,
  };
  return {
    mesaj: 'Mimari ayarlar kaydedildi.',
    settings: { ...MOCK_ARCHITECTURE_SETTINGS },
    clusterHealth: { ...MOCK_CLUSTER_HEALTH },
  };
}

export async function mockGetPortalSettings() {
  await delay(200);
  return { ...MOCK_PORTAL_SETTINGS, themeColors: [...MOCK_PORTAL_SETTINGS.themeColors] };
}

export async function mockSavePortalSettings(payload) {
  await delay(500);
  MOCK_PORTAL_SETTINGS = {
    ...MOCK_PORTAL_SETTINGS,
    ...payload,
    themeColors: payload.themeColors || MOCK_PORTAL_SETTINGS.themeColors,
  };
  return {
    mesaj: 'Portal kimliği güncellendi.',
    appTitle: MOCK_PORTAL_SETTINGS.appTitle,
    themeColors: [...MOCK_PORTAL_SETTINGS.themeColors],
    logoUrl: MOCK_PORTAL_SETTINGS.logoUrl,
  };
}

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    type: 'issue_received',
    title: 'Bildiriminiz Alındı',
    body: 'SM-12 numaralı bildiriminiz sisteme kaydedildi.',
    issueId: 12,
    readAt: null,
    isRead: false,
    metadata: { issueCode: 'SM-12', status: 'pending' },
    createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
  },
  {
    id: 2,
    type: 'issue_in_progress',
    title: 'Müdahale Başladı',
    body: 'SM-10 numaralı bildiriminiz için saha personeli müdahaleye başladı.',
    issueId: 10,
    readAt: null,
    isRead: false,
    metadata: { issueCode: 'SM-10', status: 'in_progress' },
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 3,
    type: 'issue_resolved',
    title: 'Bildiriminiz Tamamlandı',
    body: 'SM-8 numaralı bildiriminiz çözüldü olarak işaretlendi.',
    issueId: 8,
    readAt: new Date().toISOString(),
    isRead: true,
    metadata: { issueCode: 'SM-8', status: 'resolved' },
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
  },
];

export async function mockGetNotifications() {
  await delay(200);
  return MOCK_NOTIFICATIONS.map((item) => ({ ...item }));
}

export async function mockGetUnreadNotificationCount() {
  await delay(100);
  return MOCK_NOTIFICATIONS.filter((item) => !item.isRead).length;
}

export async function mockMarkNotificationRead(id) {
  await delay(100);
  const item = MOCK_NOTIFICATIONS.find((n) => n.id === Number(id));
  if (item) {
    item.isRead = true;
    item.readAt = new Date().toISOString();
  }
  return { mesaj: 'Bildirim okundu.' };
}

export async function mockMarkAllNotificationsRead() {
  await delay(100);
  MOCK_NOTIFICATIONS.forEach((item) => {
    item.isRead = true;
    item.readAt = new Date().toISOString();
  });
  return { mesaj: 'Tüm bildirimler okundu.' };
}
