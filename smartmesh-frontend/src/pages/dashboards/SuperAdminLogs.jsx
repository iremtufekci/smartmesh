import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import './SuperAdminLogs.css';

const MODULE_LABELS = {
    field_ops: 'SAHA OPS',
    auth: 'KİMLİK',
    database: 'VERİTABANI',
    sys: 'SİSTEM',
};

const MODULE_FILTER_LABELS = {
    field_ops: 'Saha Operasyonları',
    auth: 'Kimlik Doğrulama',
    database: 'Veritabanı',
    sys: 'Sistem',
};

const LEVEL_LABELS = {
    info: 'BİLGİ',
    warning: 'UYARI',
    error: 'HATA',
};

const LEVEL_CSS = {
    info: 'info',
    warning: 'warn',
    error: 'error',
};

const SEVERITY_TO_LEVEL = {
    critical: 'error',
    error: 'error',
    warn: 'warning',
    info: 'info',
};

const DATE_PERIOD_MS = {
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
};

const DEFAULT_FILTERS = {
    datePeriod: 'all',
    module: 'all',
    severity: 'all',
    keyword: '',
};

const detectModule = (message = '') => {
    const text = message.toLowerCase();
    if (['giriş', 'şifre', 'askı', 'kimlik', 'oturum'].some((term) => text.includes(term))) return 'auth';
    if (['bildirim', 'personel', 'atandı', 'çözüldü', 'sm-'].some((term) => text.includes(term))) return 'field_ops';
    if (['veritabanı', 'database', 'replika', 'sorgu'].some((term) => text.includes(term))) return 'database';
    return 'sys';
};

const formatTimestamp = (dateString) =>
    new Date(dateString).toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });

const getEntityId = (log) => {
    const smMatch = log.message?.match(/SM-\d+/i);
    if (smMatch) return smMatch[0].toUpperCase();
    if (log.ipAddress) return log.ipAddress;
    return `LOG-${log.id}`;
};

const getDateFromIso = (period) => {
    if (!period || period === 'all') return undefined;
    const ms = DATE_PERIOD_MS[period];
    if (!ms) return undefined;
    return new Date(Date.now() - ms).toISOString();
};

export default function SuperAdminLogs() {
    const [liveTail, setLiveTail] = useState(true);
    const [filters, setFilters] = useState(DEFAULT_FILTERS);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const params = {};

            const dateFrom = getDateFromIso(filters.datePeriod);
            if (dateFrom) params.dateFrom = dateFrom;

            if (filters.module !== 'all') params.module = filters.module;

            if (filters.severity !== 'all') {
                params.level = SEVERITY_TO_LEVEL[filters.severity];
            }

            if (filters.keyword.trim()) params.search = filters.keyword.trim();

            const response = await API.get('/system-logs', { params });
            let data = Array.isArray(response.data) ? response.data : [];

            if (filters.severity === 'critical') {
                data = data.filter((log) => log.level === 'error');
            }

            setLogs(data);
        } catch (err) {
            console.error('Sistem logları yüklenemedi:', err);
            setError('Sistem logları yüklenirken bir hata oluştu.');
            setLogs([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    useEffect(() => {
        if (!liveTail) return undefined;

        const interval = setInterval(fetchLogs, 15000);
        return () => clearInterval(interval);
    }, [liveTail, fetchLogs]);

    const activeFilterChips = useMemo(() => {
        const chips = [];

        if (filters.datePeriod !== 'all') {
            const labels = { '24h': 'Son 24 Saat', '7d': 'Son 7 Gün', '30d': 'Son 30 Gün' };
            chips.push({ id: 'date', label: `Tarih: ${labels[filters.datePeriod]}` });
        }
        if (filters.module !== 'all') {
            chips.push({ id: 'module', label: `Modül: ${MODULE_FILTER_LABELS[filters.module]}` });
        }
        if (filters.severity !== 'all') {
            const labels = { critical: 'Kritik', error: 'Hata', warn: 'Uyarı', info: 'Bilgi' };
            chips.push({ id: 'severity', label: `Seviye: ${labels[filters.severity]}` });
        }
        if (filters.keyword.trim()) {
            chips.push({ id: 'keyword', label: `Arama: ${filters.keyword.trim()}` });
        }

        return chips;
    }, [filters]);

    const summaryStats = useMemo(() => {
        const now = Date.now();
        const last24h = logs.filter((log) => now - new Date(log.createdAt).getTime() <= DATE_PERIOD_MS['24h']);
        const last1h = logs.filter((log) => now - new Date(log.createdAt).getTime() <= 60 * 60 * 1000);
        const errors24h = last24h.filter((log) => log.level === 'error').length;
        const errorRate = last24h.length > 0 ? `${Math.round((errors24h / last24h.length) * 100)}%` : '0%';
        const critical1h = last1h.filter((log) => log.level === 'error').length;
        const authFailures = logs.filter(
            (log) => detectModule(log.message) === 'auth' && log.level === 'error'
        ).length;

        return {
            errorRate,
            critical1h,
            authFailures,
        };
    }, [logs]);

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const handleRemoveChip = (chipId) => {
        setFilters((prev) => ({
            ...prev,
            ...(chipId === 'date' && { datePeriod: 'all' }),
            ...(chipId === 'module' && { module: 'all' }),
            ...(chipId === 'severity' && { severity: 'all' }),
            ...(chipId === 'keyword' && { keyword: '' }),
        }));
    };

    const handleClearFilters = () => {
        setFilters(DEFAULT_FILTERS);
    };

    const summaryCards = [
        { id: 'error-rate', label: 'Hata Oranı', value: summaryStats.errorRate, sub: 'Son 24 saat', icon: 'chart' },
        {
            id: 'critical',
            label: 'Kritik Olaylar',
            value: String(summaryStats.critical1h),
            sub: 'Son 1 saat',
            icon: 'alert',
            variant: 'danger',
        },
        {
            id: 'auth',
            label: 'Giriş Hataları',
            value: String(summaryStats.authFailures),
            sub: 'Filtrelenmiş kayıtlar',
            icon: 'lock',
        },
    ];

    return (
        <div className="superadmin-logs">
            <div className="superadmin-logs-header">
                <div>
                    <span className="superadmin-logs-tag">
                        <span className="superadmin-logs-tag-dot" aria-hidden="true" />
                        SM-LOG-VIEWER-01
                    </span>
                    <h1>Sistem Logları</h1>
                    <p>
                        Altyapı bakımı, kimlik doğrulama olayları ve saha operasyonları için
                        sistem denetim kayıtları.
                    </p>
                </div>
                <div className="superadmin-logs-live">
                    <label className="superadmin-logs-toggle-label">
                        <span>Canlı Akış</span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={liveTail}
                            className={`superadmin-logs-toggle ${liveTail ? 'on' : ''}`}
                            onClick={() => setLiveTail(!liveTail)}
                        >
                            <span className="superadmin-logs-toggle-knob" />
                        </button>
                    </label>
                    <span className="superadmin-logs-realtime">
                        <span className="superadmin-logs-realtime-dot" aria-hidden="true" />
                        Anlık
                    </span>
                </div>
            </div>

            <div className="superadmin-logs-filters">
                <div className="superadmin-logs-filter-grid">
                    <div className="superadmin-logs-field">
                        <label htmlFor="log-date">Tarih Aralığı</label>
                        <select
                            id="log-date"
                            value={filters.datePeriod}
                            onChange={(e) => handleFilterChange('datePeriod', e.target.value)}
                        >
                            <option value="all">Tüm Zamanlar</option>
                            <option value="24h">Son 24 Saat</option>
                            <option value="7d">Son 7 Gün</option>
                            <option value="30d">Son 30 Gün</option>
                        </select>
                    </div>
                    <div className="superadmin-logs-field">
                        <label htmlFor="log-module">Sistem Modülü</label>
                        <select
                            id="log-module"
                            value={filters.module}
                            onChange={(e) => handleFilterChange('module', e.target.value)}
                        >
                            <option value="all">Tüm Modüller</option>
                            <option value="field_ops">Saha Operasyonları</option>
                            <option value="auth">Kimlik Doğrulama</option>
                            <option value="database">Veritabanı</option>
                            <option value="sys">Sistem</option>
                        </select>
                    </div>
                    <div className="superadmin-logs-field">
                        <label htmlFor="log-severity">Önem Düzeyi</label>
                        <select
                            id="log-severity"
                            value={filters.severity}
                            onChange={(e) => handleFilterChange('severity', e.target.value)}
                        >
                            <option value="all">Tüm Seviyeler</option>
                            <option value="critical">Kritik</option>
                            <option value="error">Hata</option>
                            <option value="warn">Uyarı</option>
                            <option value="info">Bilgi</option>
                        </select>
                    </div>
                    <div className="superadmin-logs-field superadmin-logs-field--search">
                        <label htmlFor="log-keyword">Anahtar Kelime</label>
                        <div className="superadmin-logs-search">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.3-4.3" />
                            </svg>
                            <input
                                id="log-keyword"
                                type="text"
                                placeholder="Açıklama ara..."
                                value={filters.keyword}
                                onChange={(e) => handleFilterChange('keyword', e.target.value)}
                            />
                        </div>
                    </div>
                </div>
                {activeFilterChips.length > 0 && (
                    <div className="superadmin-logs-active-filters">
                        <div className="superadmin-logs-chips">
                            {activeFilterChips.map((chip) => (
                                <span key={chip.id} className="superadmin-logs-chip">
                                    {chip.label}
                                    <button
                                        type="button"
                                        aria-label={`${chip.label} filtresini kaldır`}
                                        onClick={() => handleRemoveChip(chip.id)}
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                        <button type="button" className="superadmin-logs-clear" onClick={handleClearFilters}>
                            Filtreleri Temizle
                        </button>
                    </div>
                )}
            </div>

            {error && <p className="superadmin-logs-error">{error}</p>}

            <div className="superadmin-logs-table-card">
                <div className="superadmin-logs-table-wrap">
                    {loading ? (
                        <div className="superadmin-logs-empty">Loglar yükleniyor...</div>
                    ) : logs.length === 0 ? (
                        <div className="superadmin-logs-empty">Filtreye uygun log kaydı bulunamadı.</div>
                    ) : (
                        <table className="superadmin-logs-table">
                            <thead>
                                <tr>
                                    <th>ZAMAN</th>
                                    <th>MODÜL</th>
                                    <th>SEVİYE</th>
                                    <th>KAYIT ID</th>
                                    <th>AÇIKLAMA</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => {
                                    const moduleKey = detectModule(log.message);
                                    const levelClass = LEVEL_CSS[log.level] || 'info';

                                    return (
                                        <tr
                                            key={log.id}
                                            className={log.level === 'error' ? 'critical-row' : ''}
                                        >
                                            <td className="mono">{formatTimestamp(log.createdAt)}</td>
                                            <td>
                                                <span className="superadmin-logs-module">
                                                    {MODULE_LABELS[moduleKey]}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`superadmin-logs-level ${levelClass}`}>
                                                    {LEVEL_LABELS[log.level] || log.level}
                                                </span>
                                            </td>
                                            <td className="mono">{getEntityId(log)}</td>
                                            <td className="superadmin-logs-desc">
                                                {log.level === 'error' && (
                                                    <span className="superadmin-logs-warn-icon" aria-hidden="true">⚠</span>
                                                )}
                                                {log.message}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
                <div className="superadmin-logs-footer">
                    <span>
                        <strong>{logs.length}</strong> log gösteriliyor
                    </span>
                </div>
            </div>

            <div className="superadmin-logs-summary">
                {summaryCards.map((card) => (
                    <div key={card.id} className={`superadmin-logs-summary-card ${card.variant || ''}`}>
                        <div className={`superadmin-logs-summary-icon superadmin-logs-summary-icon--${card.icon}`}>
                            {card.icon === 'chart' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                                </svg>
                            )}
                            {card.icon === 'alert' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                            )}
                            {card.icon === 'lock' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="11" width="18" height="11" rx="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                            )}
                        </div>
                        <div>
                            <span className="superadmin-logs-summary-label">{card.label}</span>
                            <strong className="superadmin-logs-summary-value">{card.value}</strong>
                            <span className="superadmin-logs-summary-sub">{card.sub}</span>
                        </div>
                    </div>
                ))}
                <button type="button" className="superadmin-logs-export" aria-label="Logları dışa aktar">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
