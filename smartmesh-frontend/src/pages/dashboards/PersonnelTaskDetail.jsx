import { useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import { getUploadUrl } from '../../utils/media';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import RouteMap from '../../components/personnel/RouteMap';
import './CitizenReportDetail.css';
import './PersonnelTaskDetail.css';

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

const ROUTE_ENGINE_LABELS = {
    pgrouting: 'pgRouting (PostGIS + OSM)',
    postgis_straight: 'PostGIS kuş uçuşu (yedek)',
};

const ROUTE_LEGEND_LABELS = {
    pgrouting: 'Yol Rotası (pgRouting / OSM sokakları)',
    postgis_straight: 'Kuş uçuşu çizgisi (PostGIS)',
};

const formatDistance = (meters) => {
    if (!meters && meters !== 0) return '—';
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(1)} km`;
};

const getCoordinates = (issue) => {
    const coords = issue?.location?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
        return { lng: coords[0], lat: coords[1] };
    }
    return null;
};

const getCurrentPosition = () =>
    new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Tarayıcınız konum servisini desteklemiyor.'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) =>
                resolve({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                }),
            () => reject(new Error('Konum izni verilmedi veya alınamadı.')),
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
        );
    });

export default function PersonnelTaskDetail({ issueId, onBack }) {
    const [step, setStep] = useState(1);
    const [issue, setIssue] = useState(null);
    const [navigation, setNavigation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [routeLoading, setRouteLoading] = useState(false);
    const [error, setError] = useState('');
    const [routeError, setRouteError] = useState('');

    useEffect(() => {
        if (!issueId) return;

        const fetchIssue = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await API.get(`/issues/${issueId}`);
                setIssue(response.data);
            } catch (err) {
                console.error('Görev detayı yüklenemedi:', err);
                setError('Görev detayı yüklenirken bir hata oluştu.');
            } finally {
                setLoading(false);
            }
        };

        fetchIssue();
    }, [issueId]);

    const statusInfo = STATUS_META[issue?.status] || STATUS_META.assigned;
    const coordinates = useMemo(() => getCoordinates(issue), [issue]);
    const imageUrl = getUploadUrl(issue?.photoUrl || issue?.imageUrl);

    const handleShowRoute = async () => {
        setRouteLoading(true);
        setRouteError('');

        try {
            const position = await getCurrentPosition();
            const response = await API.get(`/issues/${issueId}/navigation`, {
                params: { lat: position.lat, lng: position.lng },
            });
            setNavigation(response.data);
            setStep(2);
        } catch (err) {
            console.error('Rota hesaplanamadı:', err);
            setRouteError(
                err.response?.data?.hata ||
                    err.response?.data?.error ||
                    err.message ||
                    'Rota hesaplanırken bir hata oluştu.'
            );
        } finally {
            setRouteLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="personnel-task-detail">
                <div className="tracking-empty-state">Görev detayı yükleniyor...</div>
            </div>
        );
    }

    if (error || !issue) {
        return (
            <div className="personnel-task-detail">
                <div className="tracking-empty-state">
                    <p>{error || 'Görev bulunamadı.'}</p>
                    <button type="button" className="outline-action-btn" onClick={onBack}>
                        ← GÖREVLERE DÖN
                    </button>
                </div>
            </div>
        );
    }

    if (step === 2 && navigation) {
        const airDistance = navigation.postgis.distanceMeters;
        const roadDistance =
            navigation.route?.distanceMeters > 0
                ? navigation.route.distanceMeters
                : airDistance;
        const routeSource = navigation.route?.source;
        const engineLabel = ROUTE_ENGINE_LABELS[routeSource] || 'Hesaplanamadı';
        const legendLabel = ROUTE_LEGEND_LABELS[routeSource] || 'Rota çizgisi';

        return (
            <div className="personnel-task-detail">
                <div className="personnel-task-detail-header">
                    <div>
                        <span className="personnel-task-step-badge">Adım 2 / 2</span>
                        <h1>Rota ve Mesafe</h1>
                        <p>SM-{issue.id} · {issue.adressText}</p>
                    </div>
                    <div className="personnel-task-detail-actions">
                        <button type="button" className="outline-action-btn" onClick={() => setStep(1)}>
                            ← DETAYLARA DÖN
                        </button>
                        <button type="button" className="outline-action-btn" onClick={onBack}>
                            GÖREVLERE DÖN
                        </button>
                    </div>
                </div>

                <div className="personnel-route-stats">
                    <div className="personnel-route-stat">
                        <span className="personnel-route-stat-label">Yol Mesafesi</span>
                        <strong>{formatDistance(roadDistance)}</strong>
                        {navigation.route?.durationMinutes && (
                            <small>~{navigation.route.durationMinutes} dk tahmini süre</small>
                        )}
                    </div>
                    <div className="personnel-route-stat">
                        <span className="personnel-route-stat-label">PostGIS Kuş Uçuşu</span>
                        <strong>{formatDistance(airDistance)}</strong>
                        <small>ST_Distance (geography)</small>
                    </div>
                    <div className="personnel-route-stat">
                        <span className="personnel-route-stat-label">Rota Motoru</span>
                        <strong>{engineLabel}</strong>
                        <small>{navigation.pgRoutingOsmLoaded ? 'OpenStreetMap yol verisi yüklü' : 'OSM verisi henüz tam değil'}</small>
                    </div>
                </div>

                {navigation.routeNote && (
                    <p className="personnel-route-note">{navigation.routeNote}</p>
                )}

                <RouteMap
                    worker={navigation.worker}
                    issue={navigation.issue}
                    routeGeometry={navigation.route?.geometry}
                    straightLineGeometry={navigation.postgis?.straightLine}
                />

                <div className="personnel-route-legend">
                    <span><i className="legend-dot legend-dot--worker" /> Siz (Personel)</span>
                    <span><i className="legend-dot legend-dot--issue" /> Arıza Noktası</span>
                    {navigation.route && <span><i className="legend-line legend-line--route" /> {legendLabel}</span>}
                    {!navigation.route && <span><i className="legend-line legend-line--air" /> Kuş uçuşu çizgisi (PostGIS)</span>}
                </div>

                <div className="personnel-route-actions">
                    <button
                        type="button"
                        className="personnel-task-primary-btn"
                        onClick={handleShowRoute}
                        disabled={routeLoading}
                    >
                        {routeLoading ? 'Konum güncelleniyor...' : 'Rotayı Yenile'}
                    </button>
                    <a
                        className="personnel-task-secondary-btn"
                        href={`https://www.google.com/maps/dir/?api=1&origin=${navigation.worker.latitude},${navigation.worker.longitude}&destination=${navigation.issue.latitude},${navigation.issue.longitude}&travelmode=driving`}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Google Maps&apos;te Aç
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="personnel-task-detail">
            <div className="detail-top-bar">
                <div className="title-left">
                    <div className="badge-row">
                        <span className="personnel-task-step-badge">Adım 1 / 2</span>
                        <span className={`status-dot ${statusInfo.dot}`}></span>
                        <span className="report-id">SM-{issue.id}</span>
                        <span className="type-badge">{statusInfo.label.toUpperCase()}</span>
                    </div>
                    <h2>{issue.title}</h2>
                    <p>{issue.description}</p>
                </div>
                <div className="action-buttons">
                    <button type="button" className="outline-action-btn" onClick={onBack}>
                        ← GÖREVLERE DÖN
                    </button>
                    <button
                        type="button"
                        className="personnel-task-primary-btn"
                        onClick={handleShowRoute}
                        disabled={routeLoading}
                    >
                        {routeLoading ? 'OSM yolları yükleniyor (ilk sefer 1-3 dk)...' : 'ROTA VE MESAFE →'}
                    </button>
                </div>
            </div>

            {routeError && <p className="personnel-task-route-error">{routeError}</p>}

            <div className="detail-content-grid">
                <div className="left-column">
                    <div className="card-box">
                        <div className="card-box-header">
                            <h3>GÖREV BİLGİLERİ</h3>
                            <span className="sub-code">SM-{issue.id}</span>
                        </div>
                        <hr className="divider" />
                        <div className="details-grid-info">
                            <div>
                                <span className="info-label">Kategori</span>
                                <p className="info-val">{resolveIssueCategoryName(issue)}</p>
                            </div>
                            <div>
                                <span className="info-label">Öncelik</span>
                                <p className="info-val alert-text">
                                    <span className="priority-icon">!</span>{' '}
                                    {PRIORITY_LABELS[issue.aiPriority] || 'Orta'}
                                </p>
                            </div>
                            <div>
                                <span className="info-label">Atanma Tarihi</span>
                                <p className="info-val">{formatDate(issue.updatedAt || issue.createdAt)}</p>
                            </div>
                            <div>
                                <span className="info-label">Vatandaş</span>
                                <p className="info-val">{issue.citizen?.name || '—'}</p>
                            </div>
                            <div>
                                <span className="info-label">Vatandaş Telefon</span>
                                <p className="info-val">{issue.citizen?.phone || '—'}</p>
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
                                <span className="info-label">Koordinat</span>
                                <div className="coord-box">
                                    <code>
                                        {coordinates.lat.toFixed(6)}° N, {coordinates.lng.toFixed(6)}° E
                                    </code>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="right-column">
                    <div className="card-box">
                        <div className="card-box-header">
                            <h3>ARIZA FOTOĞRAFI</h3>
                        </div>
                        <hr className="divider" />
                        {imageUrl ? (
                            <>
                                <div className="image-preview-container">
                                    <img src={imageUrl} alt={issue.title} />
                                </div>
                                <div className="image-meta">
                                    <span>Saha ekibi inceleme öncesi görsel</span>
                                </div>
                            </>
                        ) : (
                            <p className="timeline-desc">Bu göreve fotoğraf eklenmemiş.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
