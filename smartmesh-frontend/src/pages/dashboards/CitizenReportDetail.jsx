import { useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import { getUploadUrl } from '../../utils/media';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import './CitizenReportDetail.css';

const STATUS_META = {
    pending: { label: 'Beklemede', dot: 'yellow' },
    assigned: { label: 'Atandı', dot: 'orange' },
    in_progress: { label: 'İşlemde', dot: 'blue' },
    resolved: { label: 'Tamamlandı', dot: 'green' },
};

const PRIORITY_LABELS = {
    low: 'Düşük',
    medium: 'Orta',
    high: 'Yüksek',
};

const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const getCoordinates = (issue) => {
    const coords = issue?.location?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
        return { lng: coords[0], lat: coords[1] };
    }
    return null;
};

export default function CitizenReportDetail({ issueId, onBack }) {
    const [issue, setIssue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!issueId) return;

        const fetchIssue = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await API.get(`/issues/${issueId}`);
                setIssue(response.data);
            } catch (err) {
                console.error('Şikayet detayı yüklenemedi:', err);
                setError('Şikayet detayı yüklenirken bir hata oluştu.');
            } finally {
                setLoading(false);
            }
        };

        fetchIssue();
    }, [issueId]);

    const statusInfo = STATUS_META[issue?.status] || STATUS_META.pending;
    const coordinates = useMemo(() => getCoordinates(issue), [issue]);
    const imageUrl = getUploadUrl(issue?.photoUrl || issue?.imageUrl);

    if (loading) {
        return (
            <div className="report-detail-wrapper">
                <div className="tracking-empty-state">Şikayet detayı yükleniyor...</div>
            </div>
        );
    }

    if (error || !issue) {
        return (
            <div className="report-detail-wrapper">
                <div className="tracking-empty-state">
                    <p>{error || 'Şikayet bulunamadı.'}</p>
                    <button type="button" className="outline-action-btn" onClick={onBack}>
                        ← GERİ DÖN
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="report-detail-wrapper">
            <div className="detail-top-bar">
                <div className="title-left">
                    <div className="badge-row">
                        <span className={`status-dot ${statusInfo.dot}`}></span>
                        <span className="report-id">SM-{issue.id}</span>
                        <span className="type-badge">{statusInfo.label.toUpperCase()}</span>
                    </div>
                    <h2>{issue.title}</h2>
                    <p>{issue.description}</p>
                </div>
                <div className="action-buttons">
                    <button type="button" className="outline-action-btn" onClick={onBack}>
                        ← GERİ DÖN
                    </button>
                </div>
            </div>

            <div className="detail-content-grid">
                <div className="left-column">
                    <div className="card-box">
                        <div className="card-box-header">
                            <h3>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="header-icon">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                </svg>
                                İŞLEM GEÇMİŞİ
                            </h3>
                            <span className="sub-code">SM-{issue.id}</span>
                        </div>
                        <hr className="divider" />

                        <div className="timeline">
                            <div className="timeline-item completed">
                                <div className="timeline-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </div>
                                <div className="timeline-info">
                                    <h4>Bildirim Alındı</h4>
                                    <span className="timeline-date">{formatDate(issue.createdAt)}</span>
                                    <p className="timeline-desc timeline-desc--highlight">
                                        Vatandaş bildirimi sisteme kaydedildi.
                                    </p>
                                </div>
                            </div>

                            {(issue.status === 'assigned' || issue.status === 'in_progress' || issue.status === 'resolved') && (
                                <div className="timeline-item completed">
                                    <div className="timeline-icon">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                    </div>
                                    <div className="timeline-info">
                                        <h4>İnceleme / Atama</h4>
                                        <span className="timeline-date">{formatDate(issue.updatedAt)}</span>
                                        <p className="timeline-desc">Bildirim ilgili birime yönlendirildi.</p>
                                    </div>
                                </div>
                            )}

                            {(issue.status === 'in_progress' || issue.status === 'resolved') && (
                                <div className={`timeline-item${issue.status === 'in_progress' ? ' active' : ' completed'}`}>
                                    <div className={`timeline-icon${issue.status === 'in_progress' ? ' timeline-icon--active' : ''}`}>
                                        {issue.status === 'in_progress' ? (
                                            <span className="active-ring"></span>
                                        ) : (
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                        )}
                                    </div>
                                    <div className="timeline-info">
                                        <h4>İşlemde</h4>
                                        <span className="timeline-date">{formatDate(issue.updatedAt)}</span>
                                        {issue.assignedWorker && (
                                            <div className="team-box">
                                                <span className="team-label">
                                                    <strong>{issue.assignedWorker.name}</strong>
                                                </span>
                                                <small>Saha ekibi müdahale ediyor</small>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card-box card-box--spaced">
                        <div className="card-box-header">
                            <h3>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="header-icon">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                </svg>
                                DETAYLAR
                            </h3>
                        </div>
                        <hr className="divider" />
                        <div className="details-grid-info">
                            <div>
                                <span className="info-label">Kategori</span>
                                <p className="info-val">{resolveIssueCategoryName(issue)}</p>
                            </div>
                            <div>
                                <span className="info-label">Önem Derecesi</span>
                                <p className="info-val alert-text">
                                    <span className="priority-icon">!</span> {PRIORITY_LABELS[issue.aiPriority] || 'Orta'}
                                </p>
                            </div>
                        </div>
                        <div className="coord-section">
                            <span className="info-label">Adres</span>
                            <div className="coord-box">
                                <code>{issue.adressText}</code>
                            </div>
                        </div>
                        {coordinates && (
                            <div className="coord-section">
                                <span className="info-label">Koordinat Verisi</span>
                                <div className="coord-box">
                                    <code>
                                        {coordinates.lat.toFixed(6)}° N, {coordinates.lng.toFixed(6)}° E
                                    </code>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="middle-column">
                    <div className="map-view-box">
                        <div className="map-pin">📍</div>
                        <div className="map-pin-badge">
                            <span className="gps-dot"></span> {issue.adressText}
                        </div>
                    </div>
                </div>

                <div className="right-column">
                    <div className="card-box">
                        <div className="card-box-header">
                            <h3>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="header-icon">
                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <polyline points="21 15 16 10 5 21" />
                                </svg>
                                GÖRSEL EK
                            </h3>
                        </div>
                        <hr className="divider" />
                        {imageUrl ? (
                            <>
                                <div className="image-preview-container">
                                    <img src={imageUrl} alt={issue.title} />
                                </div>
                                <div className="image-meta">
                                    <span>Bildirim Görseli</span>
                                </div>
                            </>
                        ) : (
                            <p className="timeline-desc">Bu bildirime görsel eklenmemiş.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
