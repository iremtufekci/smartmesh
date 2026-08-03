import './AdminDashboard.css';

const STAT_CARDS = [
    {
        id: 'STAT_ID_01',
        label: 'BEKLEYEN RAPORLAR',
        value: '124',
        dot: 'red',
        footer: '↑ %12 geçen haftadan beri',
        footerType: 'trend-up',
    },
    {
        id: 'STAT_ID_02',
        label: 'İNCELEMEDE OLANLAR',
        value: '86',
        dot: 'yellow',
        footer: 'Aktif değerlendirme süreci',
        footerType: 'neutral',
    },
    {
        id: 'STAT_ID_03',
        label: 'ÇÖZÜLEN VAKALAR',
        value: '1,204',
        dot: 'green',
        footer: '↑ %94 başarı oranı',
        footerType: 'trend-success',
    },
];

const CATEGORY_LEGEND = [
    { label: 'SU VE KANALİZASYON', percent: 40, color: '#3b82f6' },
    { label: 'ASFALT VE YOL', percent: 20, color: '#ef4444' },
    { label: 'AYDINLATMA', percent: 15, color: '#eab308' },
];

const NOTIFICATIONS = [
    {
        id: '#REP-7821',
        subject: 'Patlak Su Borusu',
        location: 'Kadıköy, Moda Cd.',
        status: 'BEKLEYEN',
        statusVariant: 'pending',
        time: '2 Dakika Önce',
    },
    {
        id: '#REP-7820',
        subject: 'Sokak Lambası Arızası',
        location: 'Beşiktaş, Barbaros Blv.',
        status: 'İNCELEMEDE',
        statusVariant: 'review',
        time: '15 Dakika Önce',
    },
    {
        id: '#REP-7819',
        subject: 'Çöp Konteyneri Dolu',
        location: 'Üsküdar, Bağlarbaşı',
        status: 'ÇÖZÜLDÜ',
        statusVariant: 'resolved',
        time: '1 Saat Önce',
    },
];

export default function AdminDashboardHome() {
    return (
        <>
            <div className="admin-page-header">
                <div>
                    <span className="admin-identity-badge">Belediye Admin · ID: BL-4402-A</span>
                    <h1>Sistem Özeti</h1>
                    <p>Kentsel altyapı raporları ve aktif iş gücü durumu.</p>
                </div>
                <div className="admin-header-actions">
                    <button type="button" className="admin-btn admin-btn--primary">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        RAPOR AL
                    </button>
                    <button type="button" className="admin-btn admin-btn--outline">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                        </svg>
                        FİLTRELE
                    </button>
                </div>
            </div>

            <div className="admin-stats-row">
                {STAT_CARDS.map((card) => (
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

            <div className="admin-middle-row">
                <div className="admin-card admin-chart-card">
                    <div className="admin-card-header">
                        <h3>
                            Kategori Dağılımı
                            <button type="button" className="info-btn" aria-label="Bilgi">ⓘ</button>
                        </h3>
                    </div>
                    <div className="donut-chart-wrap">
                        <div className="donut-chart" aria-hidden="true">
                            <div className="donut-hole">
                                <strong>5</strong>
                                <span>KATEGORİ</span>
                            </div>
                        </div>
                    </div>
                    <div className="category-legend">
                        {CATEGORY_LEGEND.map((item) => (
                            <div key={item.label} className="legend-item">
                                <span className="legend-dot" style={{ background: item.color }}></span>
                                <span>{item.label}</span>
                                <strong>({item.percent}%)</strong>
                            </div>
                        ))}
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
                                {NOTIFICATIONS.map((row) => (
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
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <button type="button" className="fab-btn" aria-label="Yeni bildirim">+</button>
                </div>
            </div>

            <div className="admin-card admin-map-card">
                <div className="admin-card-header">
                    <h3>AKTİF OPERASYON HARİTASI</h3>
                    <span className="live-feed">LIVE FEED: 41.0082° N, 28.9784° E</span>
                </div>
                <div className="admin-map-box">
                    <img
                        src="https://images.unsplash.com/photo-1526778546925-d2471f9d750e?q=80&w=1200&auto=format&fit=crop"
                        alt="İstanbul operasyon haritası"
                        loading="lazy"
                    />
                    <div className="map-critical-badge">
                        <span className="critical-dot"></span> 3 KRİTİK ALAN
                    </div>
                </div>
            </div>
        </>
    );
}
