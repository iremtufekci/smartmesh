import { useCallback, useEffect, useState } from 'react';
import API from '../../services/api';
import './SuperAdminSystem.css';

const NODE_STATUS_CLASS = {
    ONLINE: 'online',
    DEGRADED: 'degraded',
    OFFLINE: 'offline',
};

const NODE_STATUS_LABEL = {
    ONLINE: 'ÇEVRİMİÇİ',
    DEGRADED: 'KISITLI',
    OFFLINE: 'ÇEVRİMDIŞI',
};

export default function SuperAdminSystem() {
    const [stats, setStats] = useState(null);
    const [nodes, setNodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchSystemOverview = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/system/overview');
            setStats(response.data.stats || null);
            setNodes(response.data.nodes || []);
        } catch (err) {
            console.error('Sistem özeti yüklenemedi:', err);
            setError('Sistem bilgileri yüklenirken bir hata oluştu.');
            setStats(null);
            setNodes([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSystemOverview();
    }, [fetchSystemOverview]);

    return (
        <div className="superadmin-system">
            <div className="superadmin-system-header">
                <div>
                    <span className="superadmin-system-badge">Super Admin · Sistem İzleme</span>
                    <h1>Sistem Yönetimi</h1>
                    <p>Altyapı düğümleri ve platform yapılandırması.</p>
                </div>
            </div>

            {error && <p className="superadmin-system-error">{error}</p>}

            <div className="superadmin-system-stats">
                <div className="superadmin-system-stat superadmin-system-stat--blue">
                    <div className="superadmin-system-stat-top">
                        <span>SİSTEM SAĞLIĞI</span>
                        <em>SYS-002</em>
                    </div>
                    <h2>{loading ? '—' : `${stats?.systemHealth ?? 0}%`}</h2>
                    <p>{loading ? 'Yükleniyor...' : stats?.systemHealthLabel || '—'}</p>
                    {!loading && stats && (
                        <div className="superadmin-system-progress">
                            <div style={{ width: `${stats.systemHealth}%` }} />
                        </div>
                    )}
                </div>
                <div className="superadmin-system-stat superadmin-system-stat--blue">
                    <div className="superadmin-system-stat-top">
                        <span>AKTİF DÜĞÜMLER</span>
                        <em>SYS-005</em>
                    </div>
                    <h2>{loading ? '—' : stats?.activeNodes ?? 0}</h2>
                    <p>{loading ? 'Yükleniyor...' : `/ ${stats?.totalNodes ?? 0} toplam`}</p>
                </div>
                <div className="superadmin-system-stat superadmin-system-stat--orange">
                    <div className="superadmin-system-stat-top">
                        <span>ERİŞİLEBİLİRLİK</span>
                        <em>SYS-006</em>
                    </div>
                    <h2>{loading ? '—' : `${stats?.uptimePercent ?? 0}%`}</h2>
                    <p>{loading ? 'Yükleniyor...' : stats?.uptimeLabel || '—'}</p>
                </div>
                <div className="superadmin-system-stat superadmin-system-stat--navy">
                    <div className="superadmin-system-stat-top">
                        <span>SUNUCU ÇALIŞMA</span>
                        <em>SYS-007</em>
                    </div>
                    <h2>{loading ? '—' : stats?.serverUptime || '—'}</h2>
                    <p>{loading ? 'Yükleniyor...' : `TLS ${stats?.tlsVersion || '1.3'} · ${stats?.tlsLabel || 'Zorunlu'}`}</p>
                </div>
            </div>

            <div className="superadmin-system-card">
                <div className="superadmin-system-card-header">
                    <h3>Altyapı Düğümleri</h3>
                    <button type="button" className="superadmin-system-link" onClick={fetchSystemOverview}>
                        Yenile
                    </button>
                </div>
                <div className="superadmin-system-table-wrap">
                    {loading ? (
                        <div className="superadmin-system-empty">Düğüm listesi yükleniyor...</div>
                    ) : nodes.length === 0 ? (
                        <div className="superadmin-system-empty">Altyapı düğümü bulunamadı.</div>
                    ) : (
                        <table className="superadmin-system-table">
                            <thead>
                                <tr>
                                    <th>DÜĞÜM ID</th>
                                    <th>SERVİS</th>
                                    <th>BÖLGE</th>
                                    <th>DURUM</th>
                                    <th>YÜK</th>
                                </tr>
                            </thead>
                            <tbody>
                                {nodes.map((node) => (
                                    <tr key={node.id}>
                                        <td className="mono">{node.id}</td>
                                        <td><strong>{node.name}</strong></td>
                                        <td className="muted">{node.region}</td>
                                        <td>
                                            <span
                                                className={`superadmin-system-pill ${
                                                    NODE_STATUS_CLASS[node.status] || 'degraded'
                                                }`}
                                            >
                                                {NODE_STATUS_LABEL[node.status] || node.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="superadmin-system-load-bar">
                                                <div style={{ width: `${node.load}%` }} />
                                            </div>
                                            <span className="superadmin-system-load-text">{node.load}%</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
