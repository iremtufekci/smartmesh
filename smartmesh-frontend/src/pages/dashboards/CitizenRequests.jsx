import { useState } from 'react';
import './CitizenRequests.css';

const REQUEST_STATS = [
    { label: 'TOPLAM BAŞVURU', value: '24', dot: 'blue', trend: '+2 Geçen Ay', sub: null },
    { label: 'DEVAM EDEN', value: '08', dot: 'blue', trend: null, sub: null },
    { label: 'ÇÖZÜMLENEN', value: '15', dot: 'green', trend: null, sub: 'Successfully concluded' },
    { label: 'BEKLEMEDE', value: '01', dot: 'orange', trend: null, sub: 'Next operations' },
];

const REQUESTS = [
    {
        id: 'SM-2024-042',
        status: 'İşlemde',
        statusVariant: 'progress',
        category: 'Su Altyapı',
        date: '12.03.2024',
        title: 'Mahalle içi su borusu patlağı',
        description: 'Konut önündeki ana hat basınç kaybı yaşanıyor, acil müdahale talep ediliyor.',
    },
    {
        id: 'SM-2024-038',
        status: 'Tamamlandı',
        statusVariant: 'completed',
        category: 'Yol ve Asfalt',
        date: '08.03.2024',
        title: 'Sokak çukuru onarım talebi',
        description: 'Asfalt yüzeyinde derin çukur oluştu, trafik güvenliği riski mevcut.',
    },
    {
        id: 'SM-2024-031',
        status: 'İptal Edildi',
        statusVariant: 'cancelled',
        category: 'Aydınlatma',
        date: '01.03.2024',
        title: 'Sokak lambası arızası',
        description: '3 gün üst üste yanmayan lambalar için bildirim yapıldı.',
    },
    {
        id: 'SM-2024-029',
        status: 'İşlemde',
        statusVariant: 'progress',
        category: 'Park & Bahçe',
        date: '28.02.2024',
        title: 'Oyun alanı ekipman tamiri',
        description: 'Salıncak zinciri koptu, çocuk güvenliği için onarım gerekiyor.',
    },
    {
        id: 'SM-2024-025',
        status: 'Tamamlandı',
        statusVariant: 'completed',
        category: 'Temizlik',
        date: '22.02.2024',
        title: 'Çöp konteynerı taşması',
        description: 'Konteyner dolu, çevreye dökülme var. Tahliye yapıldı.',
    },
];

const STATUS_FILTERS = ['Tümü', 'İşlemde', 'Tamamlandı', 'İptal Edildi'];

export default function CitizenRequests({ onCreateRequest, onViewDetail }) {
    const [activeFilter, setActiveFilter] = useState('Tümü');
    const [categoryFilter, setCategoryFilter] = useState('all');

    const filteredRequests = REQUESTS.filter((req) => {
        const statusMatch =
            activeFilter === 'Tümü' ||
            (activeFilter === 'İşlemde' && req.status === 'İşlemde') ||
            (activeFilter === 'Tamamlandı' && req.status === 'Tamamlandı') ||
            (activeFilter === 'İptal Edildi' && req.status === 'İptal Edildi');

        const categoryMatch =
            categoryFilter === 'all' ||
            req.category.toLowerCase().includes(categoryFilter);

        return statusMatch && categoryMatch;
    });

    return (
        <div className="citizen-requests">
            <div className="requests-page-header">
                <div>
                    <h1>Taleplerim</h1>
                    <p>
                        Altyapı, çevre ve sosyal yardım taleplerinizi buradan takip edebilir,
                        geçmiş başvurularınızın durumunu anlık olarak görüntüleyebilirsiniz.
                    </p>
                </div>
                <button type="button" className="new-request-btn" onClick={onCreateRequest}>
                    <span>+</span> Yeni Talep Oluştur
                </button>
            </div>

            <div className="requests-stats">
                {REQUEST_STATS.map((stat) => (
                    <div key={stat.label} className={`request-stat-card request-stat-card--${stat.dot}`}>
                        <span className="request-stat-label">{stat.label}</span>
                        <div className="request-stat-value-row">
                            <h2>{stat.value}</h2>
                            {stat.trend && <span className="request-stat-trend">{stat.trend}</span>}
                        </div>
                        {stat.sub && <span className="request-stat-sub">{stat.sub}</span>}
                    </div>
                ))}
            </div>

            <div className="requests-table-section">
                <div className="requests-filters">
                    <div className="status-filters">
                        {STATUS_FILTERS.map((filter) => (
                            <button
                                key={filter}
                                type="button"
                                className={`status-filter-btn ${activeFilter === filter ? 'active' : ''}`}
                                onClick={() => setActiveFilter(filter)}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                    <select
                        className="category-filter"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="all">Kategori Seçin</option>
                        <option value="su">Su Altyapı</option>
                        <option value="yol">Yol ve Asfalt</option>
                        <option value="aydınlatma">Aydınlatma</option>
                        <option value="park">Park & Bahçe</option>
                        <option value="temizlik">Temizlik</option>
                    </select>
                </div>

                <div className="requests-table-wrap">
                    <table className="requests-table">
                        <thead>
                            <tr>
                                <th>DURUM</th>
                                <th>TALEP NO</th>
                                <th>KATEGORİ</th>
                                <th>TARİH</th>
                                <th>BAŞLIK / AÇIKLAMA</th>
                                <th>İŞLEMLER</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRequests.map((req) => (
                                <tr key={req.id}>
                                    <td>
                                        <span className={`request-status-pill ${req.statusVariant}`}>
                                            {req.status}
                                        </span>
                                    </td>
                                    <td className="request-no">#{req.id}</td>
                                    <td>{req.category}</td>
                                    <td className="request-date">{req.date}</td>
                                    <td>
                                        <strong>{req.title}</strong>
                                        <p>{req.description}</p>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="view-detail-link"
                                            onClick={() => onViewDetail?.(req)}
                                        >
                                            DETAYLARI GÖRÜNTÜLE
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="requests-pagination">
                    <span>Showing 1-10 of 24 records</span>
                    <div className="pagination-btns">
                        <button type="button" className="page-btn" aria-label="Önceki">‹</button>
                        <button type="button" className="page-btn active">1</button>
                        <button type="button" className="page-btn">2</button>
                        <button type="button" className="page-btn">3</button>
                        <button type="button" className="page-btn" aria-label="Sonraki">›</button>
                    </div>
                </div>
            </div>

            <div className="requests-info-row">
                <div className="info-card info-card--help">
                    <span className="info-icon">?</span>
                    <div>
                        <h4>Yardıma mı ihtiyacınız var?</h4>
                        <button type="button" className="info-link">Destek Talebi Oluştur</button>
                    </div>
                </div>
                <div className="info-card info-card--process">
                    <span className="info-icon">ⓘ</span>
                    <div>
                        <h4>Süreç Bilgilendirmesi</h4>
                        <button type="button" className="info-link">Hizmet Standartlarımızı İnceleyin</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
