// EXPO_PUBLIC_USE_MOCK_API=false ile gercek backend + yerel PostgreSQL kullanilir.
const mockFlag = String(process.env.EXPO_PUBLIC_USE_MOCK_API ?? 'true').toLowerCase();
export const USE_MOCK_API = mockFlag !== 'false';

// Mock modda her acilista login; gercek API'de oturum korunur.
export const MOCK_SKIP_SESSION_RESTORE = USE_MOCK_API;
