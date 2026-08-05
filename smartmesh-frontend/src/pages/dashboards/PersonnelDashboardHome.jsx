import { useCallback, useEffect, useState } from 'react';
import API from '../../services/api';
import './PersonnelDashboardHome.css';

export default function PersonnelDashboardHome({ userName = 'Personel' }) {
    const firstName = userName.split(' ')[0];
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchStats = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/issues/my/stats');
            setStats(response.data);
        } catch (err) {
            console.error('Personel istatistikleri yüklenemedi:', err);
            setError('Görev istatistikleri yüklenirken bir hata oluştu.');
            setStats(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const assigned = stats?.assigned ?? 0;
    const completed = stats?.completed ?? 0;
    const highPriority = stats?.highPriority ?? 0;
    const completionRate = stats?.completionRate ?? 0;
    const assignedTrend = stats?.assignedTrend ?? 0;

    const trendText =
        assignedTrend > 0
            ? `↑ Son 24 saatte +${assignedTrend}`
            : assignedTrend < 0
                ? `↓ Son 24 saatte ${assignedTrend}`
                : 'Son 24 saatte değişim yok';

    return (
        <div className="personnel-home">
            <div className="personnel-home-status-bar">
                <span className="personnel-home-duty">
                    <i className="duty-dot" aria-hidden="true" />
                    GÖREVDE AKTİF
                </span>
            </div>

            <div className="personnel-home-header">
                <div>
                    <span className="personnel-home-label">SAHA OPERASYONLARI</span>
                    <h1>Hoş geldin, {firstName}.</h1>
                    <p>
                        {loading
                            ? 'Görev bilgileri yükleniyor...'
                            : `Şu anda ${assigned} aktif görevin var.`}
                    </p>
                </div>
            </div>

            {error && <p className="personnel-home-error">{error}</p>}

            <div className="personnel-home-stats">
                <div className="personnel-home-stat personnel-home-stat--assigned">
                    <span className="personnel-home-stat-label">ATANAN GÖREVLER</span>
                    <h2>{loading ? '—' : String(assigned).padStart(2, '0')}</h2>
                    {!loading && (
                        <p className={assignedTrend >= 0 ? 'trend-up' : 'trend-down'}>{trendText}</p>
                    )}
                </div>
                <div className="personnel-home-stat personnel-home-stat--completed">
                    <span className="personnel-home-stat-label">TAMAMLANAN</span>
                    <h2>{loading ? '—' : String(completed).padStart(2, '0')}</h2>
                    <div className="personnel-home-progress">
                        <div style={{ width: loading ? '0%' : `${completionRate}%` }} />
                    </div>
                </div>
                <div className="personnel-home-stat personnel-home-stat--priority">
                    <span className="personnel-home-stat-label">YÜKSEK ÖNCELİK</span>
                    <h2>{loading ? '—' : String(highPriority).padStart(2, '0')}</h2>
                    {!loading && highPriority > 0 && (
                        <p className="attention">● Dikkat gerektiriyor</p>
                    )}
                    {!loading && highPriority === 0 && (
                        <p className="personnel-home-stat-sub">Acil görev yok</p>
                    )}
                </div>
            </div>

            <div className="personnel-home-body">
                <div className="personnel-home-map-card">
                    <div className="personnel-home-map-header">
                        <h3>CANLI SAHA HARİTASI</h3>
                        <div className="personnel-home-map-actions">
                            <button type="button" className="personnel-home-map-btn">Konumu Güncelle</button>
                        </div>
                    </div>
                    <div className="personnel-home-map">
                        <img
                            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop"
                            alt="Canlı saha haritası"
                            loading="lazy"
                        />
                        <div className="personnel-home-map-legend">
                            <strong>YAKINDAKİ SORUNLAR</strong>
                            <span><i className="dot red" /> Hub #881 Arızası</span>
                            <span><i className="dot yellow" /> Geciken Bakım</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
