import { useEffect, useState } from 'react';
import API from '../../services/api';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import './AdminMap.css';

const PRIORITY_LABELS = {
    low: 'Düşük',
    medium: 'Orta',
    high: 'Yüksek',
};

const getInitials = (name = '') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || '?';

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

const getMarkerStyle = (issue) => {
    const coords = issue?.location?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
        const lng = coords[0];
        const lat = coords[1];
        const left = `${Math.min(88, Math.max(12, ((lng + 180) / 360) * 100))}%`;
        const top = `${Math.min(82, Math.max(18, ((90 - lat) / 180) * 100))}%`;
        return { left, top };
    }
    return { left: '66%', top: '26%' };
};

const getWorkerStatusLabel = (person) => {
    if (person.status === 'busy') return 'MEŞGUL';
    if (person.activeTasks > 0) return 'ATANDI';
    return 'MÜSAİT';
};

const getWorkerStatusClass = (person) => {
    if (person.status === 'busy') return 'busy';
    if (person.activeTasks > 0) return 'assigned';
    return 'available';
};

const getWorkerTaskLabel = (person) => {
    if (person.inProgressTasks > 0) return `${person.inProgressTasks} devam eden görev`;
    if (person.activeTasks > 0) return `${person.activeTasks} atanan görev`;
    return 'Görev yok';
};

export default function AdminMap({ assignIssueId, onClearAssignIssue }) {
    const [issue, setIssue] = useState(null);
    const [issueLoading, setIssueLoading] = useState(false);
    const [workers, setWorkers] = useState([]);
    const [workersLoading, setWorkersLoading] = useState(false);
    const [workersError, setWorkersError] = useState('');
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [assignLoading, setAssignLoading] = useState(false);
    const [assignError, setAssignError] = useState('');
    const [assignSuccess, setAssignSuccess] = useState('');

    useEffect(() => {
        if (!assignIssueId) {
            setIssue(null);
            setWorkers([]);
            setSelectedStaff(null);
            setAssignError('');
            setAssignSuccess('');
            return;
        }

        const fetchData = async () => {
            setIssueLoading(true);
            setWorkersLoading(true);
            setWorkersError('');
            setAssignError('');
            setAssignSuccess('');
            setSelectedStaff(null);

            try {
                const [issueResponse, workersResponse] = await Promise.all([
                    API.get(`/issues/${assignIssueId}`),
                    API.get('/users/workers'),
                ]);
                setIssue(issueResponse.data);
                setWorkers(Array.isArray(workersResponse.data) ? workersResponse.data : []);
            } catch (err) {
                console.error('Harita atama verisi yüklenemedi:', err);
                setWorkersError('Atama bilgileri yüklenirken bir hata oluştu.');
                setIssue(null);
                setWorkers([]);
            } finally {
                setIssueLoading(false);
                setWorkersLoading(false);
            }
        };

        fetchData();
    }, [assignIssueId]);

    const isWorkerAssignable = (person) => person.status !== 'busy';

    const handleAssignSubmit = async () => {
        if (!selectedStaff || !assignIssueId || !isWorkerAssignable(selectedStaff)) return;

        setAssignLoading(true);
        setAssignError('');
        setAssignSuccess('');

        try {
            await API.patch(`/issues/${assignIssueId}/assign`, {
                assignedWorkerId: selectedStaff.id,
            });

            setAssignSuccess(`${selectedStaff.name} başarıyla atandı.`);

            const [issueResponse, workersResponse] = await Promise.all([
                API.get(`/issues/${assignIssueId}`),
                API.get('/users/workers'),
            ]);
            setIssue(issueResponse.data);
            setWorkers(Array.isArray(workersResponse.data) ? workersResponse.data : []);
            setSelectedStaff(null);
        } catch (err) {
            console.error('Personel ataması başarısız:', err);
            setAssignError(err.response?.data?.hata || 'Personel atanırken bir hata oluştu.');
        } finally {
            setAssignLoading(false);
        }
    };

    const markerStyle = issue ? getMarkerStyle(issue) : { left: '66%', top: '26%' };
    const isAssignMode = Boolean(assignIssueId);
    const availableWorkersCount = workers.filter(
        (worker) => worker.status === 'available' && worker.activeTasks === 0
    ).length;

    return (
        <div className="admin-map-page">
            <div className="admin-map-canvas">
                <div className="map-grid-bg" aria-hidden="true"></div>

                <svg className="map-path-svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="4" result="blur" />
                            <feMerge>
                                <feMergeNode in="blur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>
                    <path
                        d="M 120 520 L 120 380 L 420 380 L 420 220 L 680 220 L 680 180"
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#glow)"
                        className="map-glow-path"
                    />
                </svg>

                <div className="map-marker map-marker--start" style={{ left: '10%', bottom: '12%' }} aria-hidden="true">
                    <span className="marker-dot"></span>
                </div>

                <div
                    className={`map-marker map-marker--critical ${isAssignMode ? 'map-marker--active' : ''}`}
                    style={markerStyle}
                    aria-hidden="true"
                >
                    <span className="marker-icon">📍</span>
                </div>

                <div className="map-overlay map-controls">
                    <span className="overlay-label">HARİTA KONTROLLERİ</span>
                    <div className="control-buttons">
                        <button type="button" className="map-control-btn" aria-label="Katmanlar">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                            </svg>
                        </button>
                        <button type="button" className="map-control-btn" aria-label="Konum">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                            </svg>
                        </button>
                    </div>
                </div>

                {isAssignMode && issue && (
                    <div className="map-overlay map-alert">
                        <span className="alert-icon">🎯</span>
                        <p>
                            <strong>PERSONEL ATAMA:</strong> {issue.title}
                        </p>
                    </div>
                )}

                {isAssignMode ? (
                    <div className="map-overlay asset-card">
                        {issueLoading ? (
                            <p className="map-loading-text">Rapor yükleniyor...</p>
                        ) : issue ? (
                            <>
                                <div className="asset-card-header">
                                    <div className="asset-id-row">
                                        <span className="asset-status-dot"></span>
                                        <span className="asset-id">SM-{issue.id}</span>
                                    </div>
                                    <span className="asset-distance">{PRIORITY_LABELS[issue.aiPriority] || 'Orta'}</span>
                                </div>

                                <div className="asset-title-row">
                                    <div className="asset-tools-badge" aria-hidden="true">🛠</div>
                                    <h3>{issue.title}</h3>
                                </div>

                                <div className="asset-details">
                                    <div className="asset-detail-row">
                                        <span className="detail-label">Kategori:</span>
                                        <span>{resolveIssueCategoryName(issue)}</span>
                                    </div>
                                    <div className="asset-detail-row">
                                        <span className="detail-label">Bildirildi:</span>
                                        <span>{formatTimeAgo(issue.createdAt)}</span>
                                    </div>
                                    <div className="asset-detail-row">
                                        <span className="detail-label">Adres:</span>
                                        <span>{issue.adressText}</span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="map-cancel-btn"
                                    onClick={onClearAssignIssue}
                                >
                                    Atamayı İptal Et
                                </button>
                            </>
                        ) : (
                            <p className="map-loading-text">Rapor bulunamadı.</p>
                        )}
                    </div>
                ) : (
                    <div className="map-overlay asset-card asset-card--idle">
                        <p className="map-idle-text">
                            Reports sayfasından <strong>Personel Ata</strong> ile bir görev seçin.
                        </p>
                    </div>
                )}

                {isAssignMode && (
                    <aside className="map-assign-panel">
                        <div className="map-assign-header">
                            <h2>Personel Ata</h2>
                            <button
                                type="button"
                                className="map-assign-close"
                                onClick={onClearAssignIssue}
                                aria-label="Paneli kapat"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="map-assign-subtitle">
                            <span>{workersLoading ? '...' : `${availableWorkersCount} müsait personel`}</span>
                        </div>

                        {workersError && <p className="map-assign-error">{workersError}</p>}

                        <div className="map-staff-list">
                            {workersLoading ? (
                                <div className="map-assign-empty">Personel yükleniyor...</div>
                            ) : workers.length === 0 ? (
                                <div className="map-assign-empty">Kayıtlı saha personeli bulunamadı.</div>
                            ) : (
                                workers.map((person) => {
                                    const assignable = isWorkerAssignable(person);

                                    return (
                                        <button
                                            key={person.id}
                                            type="button"
                                            disabled={!assignable}
                                            className={`map-staff-item ${selectedStaff?.id === person.id ? 'selected' : ''} ${!assignable ? 'disabled' : ''}`}
                                            onClick={() => assignable && setSelectedStaff(person)}
                                            title={!assignable ? 'Meşgul personel yeni göreve atanamaz' : undefined}
                                        >
                                            <span className="map-staff-avatar">{getInitials(person.name)}</span>
                                            <div className="map-staff-info">
                                                <strong>{person.name}</strong>
                                                <span>{person.email}</span>
                                            </div>
                                            <div className="map-staff-status">
                                                <span className={getWorkerStatusClass(person)}>
                                                    {getWorkerStatusLabel(person)}
                                                </span>
                                                <small>{getWorkerTaskLabel(person)}</small>
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>

                        {assignError && <p className="map-assign-error">{assignError}</p>}
                        {assignSuccess && <p className="map-assign-success">{assignSuccess}</p>}

                        <button
                            type="button"
                            className="map-assign-submit"
                            onClick={handleAssignSubmit}
                            disabled={!selectedStaff || assignLoading || !isWorkerAssignable(selectedStaff)}
                        >
                            {assignLoading ? 'ATANIYOR...' : 'ATA VE GÖNDER'}
                        </button>
                    </aside>
                )}
            </div>

            <footer className="admin-map-footer">
                <p>© 2026 SmartMesh Municipal Infrastructure</p>
            </footer>
        </div>
    );
}
