import { useCallback, useEffect, useState } from 'react';
import API from '../../services/api';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import './SuperAdminDashboardHome.css';

const ISSUE_STATUS_LABELS = {
    pending: 'BEKLEMEDE',
    assigned: 'ATANDI',
    in_progress: 'İŞLEMDE',
    resolved: 'ÇÖZÜLDÜ',
};

const ISSUE_STATUS_VARIANT = {
    pending: 'warning',
    assigned: 'warning',
    in_progress: 'warning',
    resolved: 'optimal',
};

const LOG_LEVEL_DOT = {
    info: 'green',
    warning: 'blue',
    error: 'red',
};

const LOG_LEVEL_LABEL = {
    info: 'BİLGİ',
    warning: 'UYARI',
    error: 'HATA',
};

const formatTimeAgo = (dateString) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dk önce`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} saat önce`;
    const days = Math.floor(hours / 24);
    return `${days} gün önce`;
};

const formatDateTime = (dateString) =>
    new Date(dateString).toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

export default function SuperAdminDashboardHome() {
    const [stats, setStats] = useState(null);
    const [activityLogs, setActivityLogs] = useState([]);
    const [recentIssues, setRecentIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [logsLoading, setLogsLoading] = useState(true);
    const [issuesLoading, setIssuesLoading] = useState(true);
    const [error, setError] = useState('');
    const [logsError, setLogsError] = useState('');
    const [issuesError, setIssuesError] = useState('');

    const fetchStats = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/issues/super-admin/stats');
            setStats(response.data);
        } catch (err) {
            console.error('Super Admin istatistikleri yüklenemedi:', err);
            setError('Sistem bilgileri yüklenirken bir hata oluştu.');
            setStats(null);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchSystemLogs = useCallback(async () => {
        setLogsLoading(true);
        setLogsError('');

        try {
            const response = await API.get('/system-logs', { params: { limit: 4 } });
            setActivityLogs(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error('Sistem logları yüklenemedi:', err);
            setLogsError('Sistem logları yüklenirken bir hata oluştu.');
            setActivityLogs([]);
        } finally {
            setLogsLoading(false);
        }
    }, []);

    const fetchRecentIssues = useCallback(async () => {
        setIssuesLoading(true);
        setIssuesError('');

        try {
            const response = await API.get('/issues/super-admin/recent-issues', { params: { limit: 4 } });
            setRecentIssues(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error('Son bildirimler yüklenemedi:', err);
            setIssuesError('Son altyapı bildirimleri yüklenirken bir hata oluştu.');
            setRecentIssues([]);
        } finally {
            setIssuesLoading(false);
        }
    }, []);

    const refreshDashboard = useCallback(async () => {
        await Promise.all([fetchStats(), fetchSystemLogs(), fetchRecentIssues()]);
    }, [fetchStats, fetchSystemLogs, fetchRecentIssues]);

    useEffect(() => {
        refreshDashboard();
    }, [refreshDashboard]);

    const statCards = loading && !stats
        ? [
              { id: 'SYS-001', label: 'AKTİF UYARILAR', value: '—', sub: 'Yükleniyor...', accent: 'red', loading: true },
              { id: 'SYS-002', label: 'SİSTEM SAĞLIĞI', value: '—', sub: 'Yükleniyor...', accent: 'blue', loading: true },
              { id: 'SYS-003', label: 'SAHA EKİPLERİ', value: '—', sub: 'Yükleniyor...', accent: 'blue', loading: true },
              { id: 'SYS-004', label: 'BEKLEYEN GÖREVLER', value: '—', sub: 'Yükleniyor...', accent: 'navy', loading: true },
          ]
        : stats
        ? [
              {
                  id: 'SYS-001',
                  label: 'AKTİF UYARILAR',
                  value: String(stats.urgentAlerts ?? 0),
                  sub: 'Kritik öncelikli açık bildirim',
                  footer: `${stats.pending ?? 0} beklemede`,
                  footerType: stats.urgentAlerts > 0 ? 'trend-up' : '',
                  accent: 'red',
              },
              {
                  id: 'SYS-002',
                  label: 'SİSTEM SAĞLIĞI',
                  value: `${stats.systemHealth ?? 0}%`,
                  sub: 'Çözüm oranı',
                  progress: stats.systemHealth ?? 0,
                  accent: 'blue',
              },
              {
                  id: 'SYS-003',
                  label: 'SAHA EKİPLERİ',
                  value: String(stats.fieldTeams?.total ?? 0),
                  sub: `${stats.fieldTeams?.available ?? 0} müsait · ${stats.fieldTeams?.busy ?? 0} meşgul`,
                  avatars: (stats.fieldTeams?.total ?? 0) > 0,
                  accent: 'blue',
              },
              {
                  id: 'SYS-004',
                  label: 'BEKLEYEN GÖREVLER',
                  value: String(stats.pendingTasks ?? 0),
                  sub: 'Açık / devam eden işler',
                  footer: `${stats.inReview ?? 0} saha operasyonunda`,
                  accent: 'navy',
              },
          ]
        : [];

    return (
        <div className="superadmin-home">
            <div className="superadmin-home-header">
                <div>
                    <h1>Sistem Genel Bakış</h1>
                    <p>Canlı sistem metrikleri, bildirimler ve altyapı durumu.</p>
                </div>
            </div>

            {error && <p className="superadmin-home-error">{error}</p>}

            <div className="superadmin-home-stats">
                {statCards.length === 0 && !loading ? (
                    <div className="superadmin-home-loading">Sistem bilgileri yüklenemedi.</div>
                ) : (
                    statCards.map((card) => (
                        <div
                            key={card.id}
                            className={`superadmin-home-stat superadmin-home-stat--${card.accent}${
                                card.loading ? ' superadmin-home-stat--loading' : ''
                            }`}
                        >
                            <div className="superadmin-home-stat-top">
                                <span className="superadmin-home-stat-label">{card.label}</span>
                                <span className="superadmin-home-stat-id">{card.id}</span>
                            </div>
                            <div className="superadmin-home-stat-body">
                                <h2>{card.value}</h2>
                                <span>{card.sub}</span>
                            </div>
                            {card.progress != null && (
                                <div className="superadmin-home-progress">
                                    <div style={{ width: `${card.progress}%` }} />
                                </div>
                            )}
                            {card.avatars && stats?.fieldTeams?.total > 0 && (
                                <div className="superadmin-home-avatars">
                                    <span>P</span>
                                    <span>S</span>
                                    <span>A</span>
                                    {stats.fieldTeams.total > 3 && (
                                        <em>+{stats.fieldTeams.total - 3}</em>
                                    )}
                                </div>
                            )}
                            {card.footer && (
                                <p className={`superadmin-home-stat-footer ${card.footerType || ''}`}>
                                    {card.footer}
                                </p>
                            )}
                        </div>
                    ))
                )}
            </div>

            {stats && (
                <div className="superadmin-home-user-summary">
                    <span>Toplam kullanıcı: <strong>{stats.users.total}</strong></span>
                    <span>Admin: <strong>{stats.users.admins}</strong></span>
                    <span>Vatandaş: <strong>{stats.users.citizens}</strong></span>
                    <span>Personel: <strong>{stats.users.workers}</strong></span>
                    <span>Toplam bildirim: <strong>{stats.totalIssues}</strong></span>
                    <span>Çözülen: <strong>{stats.resolved}</strong></span>
                </div>
            )}

            <div className="superadmin-home-middle">
                <div className="superadmin-home-card">
                    <div className="superadmin-home-card-header">
                        <h3>Sistem Aktivite Logları</h3>
                        <button
                            type="button"
                            className="superadmin-home-refresh"
                            aria-label="Logları yenile"
                            onClick={fetchSystemLogs}
                            disabled={logsLoading}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="23 4 23 10 17 10" />
                                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                            </svg>
                        </button>
                    </div>
                    {logsError && <div className="superadmin-home-empty">{logsError}</div>}
                    {logsLoading ? (
                        <div className="superadmin-home-empty">Loglar yükleniyor...</div>
                    ) : activityLogs.length === 0 ? (
                        <div className="superadmin-home-empty">Henüz sistem logu bulunmuyor.</div>
                    ) : (
                        <ul className="superadmin-home-activity">
                            {activityLogs.map((log) => (
                                <li key={log.id}>
                                    <span className={`dot ${LOG_LEVEL_DOT[log.level] || 'blue'}`} />
                                    <div>
                                        <strong>{log.message}</strong>
                                        <span>
                                            {LOG_LEVEL_LABEL[log.level] || log.level.toUpperCase()} ·{' '}
                                            {formatTimeAgo(log.createdAt)}
                                            {log.ipAddress ? ` · ${log.ipAddress}` : ''}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <div className="superadmin-home-card">
                <div className="superadmin-home-card-header">
                    <h3>Son Altyapı Bildirimleri</h3>
                    <button
                        type="button"
                        className="superadmin-home-refresh"
                        aria-label="Bildirimleri yenile"
                        onClick={fetchRecentIssues}
                        disabled={issuesLoading}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="23 4 23 10 17 10" />
                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                        </svg>
                    </button>
                </div>
                <div className="superadmin-home-table-wrap">
                    {issuesError && <div className="superadmin-home-empty">{issuesError}</div>}
                    {issuesLoading ? (
                        <div className="superadmin-home-empty">Bildirimler yükleniyor...</div>
                    ) : recentIssues.length === 0 ? (
                        <div className="superadmin-home-empty">Henüz bildirim kaydı yok.</div>
                    ) : (
                        <table className="superadmin-home-table">
                            <thead>
                                <tr>
                                    <th>BİLDİRİM ID</th>
                                    <th>KATEGORİ</th>
                                    <th>KONUM</th>
                                    <th>DURUM</th>
                                    <th>BİLDİRİLDİ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentIssues.map((issue) => {
                                    const variant =
                                        issue.aiPriority === 'high' && issue.status !== 'resolved'
                                            ? 'disconnected'
                                            : ISSUE_STATUS_VARIANT[issue.status] || 'warning';

                                    return (
                                        <tr key={issue.id}>
                                            <td className="mono">SM-{issue.id}</td>
                                            <td>{resolveIssueCategoryName(issue)}</td>
                                            <td className="muted">{issue.adressText || '—'}</td>
                                            <td>
                                                <span className={`superadmin-home-pill ${variant}`}>
                                                    {ISSUE_STATUS_LABELS[issue.status] || issue.status}
                                                </span>
                                            </td>
                                            <td className="mono">{formatDateTime(issue.createdAt)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
