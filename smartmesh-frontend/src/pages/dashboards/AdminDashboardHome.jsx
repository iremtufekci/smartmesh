import { useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import CitizenIssueMap from '../../components/citizen/CitizenIssueMap';
import './AdminDashboard.css';

const CATEGORY_COLORS = ['#3b82f6', '#ef4444', '#eab308', '#22c55e', '#8b5cf6', '#f97316', '#06b6d4', '#94a3b8'];

const buildConicGradient = (categories) => {
    if (!categories.length) {
        return '#e2e8f0';
    }

    let currentDeg = 0;
    const totalPercent = categories.reduce((sum, item) => sum + item.percent, 0) || 100;

    const stops = categories.map((item, index) => {
        const sweep = (item.percent / totalPercent) * 360;
        const start = currentDeg;
        const end = index === categories.length - 1 ? 360 : currentDeg + sweep;
        currentDeg += sweep;
        const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];
        return `${color} ${start}deg ${end}deg`;
    });

    return `conic-gradient(${stops.join(', ')})`;
};

const STATUS_DISPLAY = {
    pending: { label: 'BEKLEYEN', variant: 'pending' },
    assigned: { label: 'İNCELEMEDE', variant: 'review' },
    in_progress: { label: 'İŞLEMDE', variant: 'review' },
    resolved: { label: 'ÇÖZÜLDÜ', variant: 'resolved' },
};

const formatTimeAgo = (dateString) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} Dakika Önce`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} Saat Önce`;
    const days = Math.floor(hours / 24);
    return `${days} Gün Önce`;
};

const mapRecentIssue = (issue) => {
    const statusInfo = STATUS_DISPLAY[issue.status] || STATUS_DISPLAY.pending;

    return {
        id: `#SM-${issue.id}`,
        subject: issue.title,
        location: issue.adressText,
        status: statusInfo.label,
        statusVariant: statusInfo.variant,
        time: formatTimeAgo(issue.createdAt),
    };
};

export default function AdminDashboardHome({ onOpenIssue }) {
    const [stats, setStats] = useState({
        pending: 0,
        inReview: 0,
        resolved: 0,
        total: 0,
        successRate: 0,
        categoryDistribution: [],
        recentIssues: [],
    });
    const [statsLoading, setStatsLoading] = useState(true);
    const [statsError, setStatsError] = useState('');
    const [issues, setIssues] = useState([]);

    useEffect(() => {
        const fetchStats = async () => {
            setStatsLoading(true);
            setStatsError('');

            try {
                const response = await API.get('/issues/admin/stats');
                setStats(response.data);
            } catch (error) {
                console.error('Admin istatistikleri yüklenemedi:', error);
                setStatsError('İstatistikler yüklenemedi.');
            } finally {
                setStatsLoading(false);
            }
        };

        const fetchIssues = async () => {
            try {
                const response = await API.get('/issues');
                setIssues(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error('Harita sorunları yüklenemedi:', error);
                setIssues([]);
            }
        };

        fetchStats();
        fetchIssues();
        const poll = setInterval(fetchIssues, 12000);
        return () => clearInterval(poll);
    }, []);

    const statCards = useMemo(
        () => [
            {
                id: 'STAT_ID_01',
                label: 'BEKLEYEN RAPORLAR',
                value: statsLoading ? '...' : stats.pending,
                dot: 'red',
                footer: 'Sistemde bekleyen bildirimler',
                footerType: 'trend-up',
            },
            {
                id: 'STAT_ID_02',
                label: 'İNCELEMEDE OLANLAR',
                value: statsLoading ? '...' : stats.inReview,
                dot: 'yellow',
                footer: 'Aktif değerlendirme süreci',
                footerType: 'neutral',
            },
            {
                id: 'STAT_ID_03',
                label: 'ÇÖZÜLEN VAKALAR',
                value: statsLoading ? '...' : stats.resolved,
                dot: 'green',
                footer: statsLoading ? '...' : `%${stats.successRate} başarı oranı`,
                footerType: 'trend-success',
            },
        ],
        [stats, statsLoading]
    );

    const categoryLegend = useMemo(
        () =>
            stats.categoryDistribution.map((item, index) => ({
                label: item.name.toUpperCase(),
                percent: item.percent,
                count: item.count,
                color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
            })),
        [stats.categoryDistribution]
    );

    const donutGradient = useMemo(
        () => buildConicGradient(stats.categoryDistribution),
        [stats.categoryDistribution]
    );

    const recentNotifications = useMemo(
        () => (stats.recentIssues || []).slice(0, 4).map(mapRecentIssue),
        [stats.recentIssues]
    );

    return (
        <>
            <div className="admin-page-header">
                <div>
                    <h1>Sistem Özeti</h1>
                    <p>Kentsel altyapı raporları ve aktif iş gücü durumu.</p>
                </div>
            </div>

            {statsError && (
                <p className="admin-stats-error">{statsError}</p>
            )}

            <div className="admin-stats-row">
                {statCards.map((card) => (
                    <div key={card.id} className="admin-stat-card">
                        <div className="admin-stat-top">
                            <span className={`admin-stat-dot ${card.dot}`}></span>
                            <span className="admin-stat-id">{card.id}</span>
                        </div>
                        <span className="admin-stat-label">{card.label}</span>
                        <h2>{card.value}</h2>
                        <p className={`admin-stat-footer ${card.footerType}`}>{card.footer}</p>
                    </div>
                ))}
            </div>

            <CitizenIssueMap issues={issues} onSelect={onOpenIssue} />

            <div className="admin-middle-row">
                <div className="admin-card admin-chart-card">
                    <div className="admin-card-header">
                        <h3>
                            Kategori Dağılımı
                            <button type="button" className="info-btn" aria-label="Bilgi">ⓘ</button>
                        </h3>
                    </div>
                    <div className="donut-chart-wrap">
                        <div
                            className="donut-chart"
                            style={{ background: statsLoading ? '#e2e8f0' : donutGradient }}
                            aria-hidden="true"
                        >
                            <div className="donut-hole">
                                <strong>{statsLoading ? '...' : categoryLegend.length}</strong>
                                <span>KATEGORİ</span>
                            </div>
                        </div>
                    </div>
                    <div className="category-legend">
                        {statsLoading ? (
                            <p className="admin-chart-loading">Kategori verileri yükleniyor...</p>
                        ) : categoryLegend.length === 0 ? (
                            <p className="admin-chart-loading">Henüz kategorize edilmiş sorun yok.</p>
                        ) : (
                            categoryLegend.map((item) => (
                                <div key={item.label} className="legend-item">
                                    <span className="legend-dot" style={{ background: item.color }}></span>
                                    <span>{item.label}</span>
                                    <strong>({item.percent}% · {item.count})</strong>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="admin-card admin-table-card">
                    <div className="admin-card-header">
                        <h3>Son Bildirimler</h3>
                        <button type="button" className="view-all-link">TÜMÜNÜ GÖR</button>
                    </div>
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID CODE</th>
                                    <th>KONU</th>
                                    <th>KONUM</th>
                                    <th>DURUM</th>
                                    <th>ZAMAN</th>
                                </tr>
                            </thead>
                            <tbody>
                                {statsLoading ? (
                                    <tr>
                                        <td colSpan="5" className="admin-table-empty">
                                            Son bildirimler yükleniyor...
                                        </td>
                                    </tr>
                                ) : recentNotifications.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="admin-table-empty">
                                            Henüz bildirim bulunmuyor.
                                        </td>
                                    </tr>
                                ) : (
                                    recentNotifications.map((row) => (
                                        <tr key={row.id}>
                                            <td className="mono">{row.id}</td>
                                            <td>{row.subject}</td>
                                            <td className="muted">{row.location}</td>
                                            <td>
                                                <span className={`status-pill ${row.statusVariant}`}>
                                                    {row.status}
                                                </span>
                                            </td>
                                            <td className="muted">{row.time}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <button type="button" className="fab-btn" aria-label="Yeni bildirim">+</button>
                </div>
            </div>
        </>
    );
}
