import { useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import './CitizenReportTracking.css';

const STATUS_FILTERS = [
    { id: 'all', label: 'Tümü' },
    { id: 'pending', label: 'Beklemede' },
    { id: 'assigned', label: 'Atandı' },
    { id: 'in_progress', label: 'İşlemde' },
];

const ACTIVE_STATUSES = ['pending', 'assigned', 'in_progress'];

const STATUS_META = {
    pending: { label: 'Beklemede', variant: 'pending', dot: 'yellow' },
    assigned: { label: 'Atandı', variant: 'assigned', dot: 'orange' },
    in_progress: { label: 'İşlemde', variant: 'progress', dot: 'blue' },
};

const normalizeStatus = (status) => {
    const value = String(status || 'pending').trim().toLowerCase();
    if (ACTIVE_STATUSES.includes(value) || value === 'resolved') {
        return value;
    }
    return 'pending';
};

const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const mapIssue = (issue) => {
    const status = normalizeStatus(issue.status);
    const statusInfo = STATUS_META[status] || STATUS_META.pending;

    return {
        id: issue.id,
        code: `SM-${issue.id}`,
        title: issue.title,
        description: issue.description || '',
        category: resolveIssueCategoryName(issue),
        adressText: issue.adressText,
        status,
        statusLabel: statusInfo.label,
        statusVariant: statusInfo.variant,
        dot: statusInfo.dot,
        createdAt: formatDate(issue.createdAt),
        photoUrl: issue.photoUrl,
    };
};

const matchesFilter = (issue, filterId) => {
    if (filterId === 'all') return ACTIVE_STATUSES.includes(issue.status);
    return issue.status === filterId;
};

export default function CitizenReportTracking({ onViewDetail }) {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');

    useEffect(() => {
        const fetchActiveIssues = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await API.get('/issues/my');
                const mapped = response.data.map(mapIssue);
                setIssues(mapped.filter((issue) => ACTIVE_STATUSES.includes(issue.status)));
            } catch (err) {
                console.error('Şikayetler yüklenemedi:', err);
                setError('Şikayetleriniz yüklenirken bir hata oluştu.');
                setIssues([]);
            } finally {
                setLoading(false);
            }
        };

        fetchActiveIssues();
    }, []);

    const filteredIssues = useMemo(
        () => issues.filter((issue) => matchesFilter(issue, activeFilter)),
        [issues, activeFilter]
    );

    return (
        <div className="citizen-report-tracking">
            <div className="tracking-page-header">
                <div>
                    <h1>Şikayet Takip</h1>
                    <p>
                        Bildirimlerinizin güncel durumunu veritabanından anlık olarak
                        takip edebilirsiniz.
                    </p>
                </div>
            </div>

            <div className="tracking-panel">
                <div className="tracking-filters">
                    {STATUS_FILTERS.map((filter) => (
                        <button
                            key={filter.id}
                            type="button"
                            className={`tracking-filter-btn${activeFilter === filter.id ? ' active' : ''}`}
                            onClick={() => setActiveFilter(filter.id)}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="tracking-empty-state">
                        <p>Şikayetleriniz yükleniyor...</p>
                    </div>
                ) : error ? (
                    <div className="tracking-empty-state">
                        <p>{error}</p>
                    </div>
                ) : filteredIssues.length === 0 ? (
                    <div className="tracking-empty-state">
                        <p>
                            {activeFilter === 'all'
                                ? 'Aktif bir şikayetiniz bulunmuyor.'
                                : 'Seçilen filtreye uygun şikayet bulunamadı.'}
                        </p>
                    </div>
                ) : (
                    <div className="tracking-list">
                        {filteredIssues.map((issue) => (
                            <article key={issue.id} className={`tracking-card tracking-card--${issue.statusVariant}`}>
                                <div className="tracking-card-top">
                                    <div className="tracking-card-badges">
                                        <span className={`tracking-status-dot ${issue.dot}`} />
                                        <span className="tracking-code">{issue.code}</span>
                                        <span className={`tracking-status-pill ${issue.statusVariant}`}>
                                            {issue.statusLabel}
                                        </span>
                                    </div>
                                    <span className="tracking-date">{issue.createdAt}</span>
                                </div>

                                <h3>{issue.title}</h3>
                                <p className="tracking-category">{issue.category}</p>
                                <p className="tracking-address">📍 {issue.adressText}</p>
                                {issue.description && (
                                    <p className="tracking-description">{issue.description}</p>
                                )}

                                <button
                                    type="button"
                                    className="tracking-detail-btn"
                                    onClick={() => onViewDetail?.(issue)}
                                >
                                    DETAYLARI GÖRÜNTÜLE →
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
