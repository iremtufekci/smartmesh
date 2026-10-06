import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import { getUploadUrl } from '../../utils/media';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import './AdminReports.css';

const URGENCY_META = {
    high: { label: 'KRİTİK', variant: 'critical', dot: 'red' },
    medium: { label: 'ORTA', variant: 'medium', dot: 'blue' },
    low: { label: 'DÜŞÜK', variant: 'low', dot: 'gray' },
};

const STATUS_META = {
    pending: { label: 'BEKLEMEDE', note: 'Atama bekleniyor' },
    assigned: { label: 'ATANDI', note: 'Personele atandı' },
    in_progress: { label: 'İŞLEMDE', note: 'Saha ekibi müdahale ediyor' },
    resolved: { label: 'ÇÖZÜLDÜ', note: 'Tamamlandı' },
};

const PRIORITY_LABELS = {
    low: 'Düşük',
    medium: 'Orta',
    high: 'Yüksek',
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

const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const getInitials = (name = '') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || '?';

const getCoordinates = (issue) => {
    const coords = issue?.location?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
        return { lng: coords[0], lat: coords[1] };
    }
    return null;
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

const STATUS_FILTERS = [
    { id: 'all', label: 'Tümü' },
    { id: 'available', label: 'Müsait' },
    { id: 'assigned', label: 'Atandı' },
    { id: 'busy', label: 'Meşgul' },
];

const matchesStatusFilter = (worker, filter) => {
    if (filter === 'all') return true;
    if (filter === 'busy') return worker.status === 'busy';
    if (filter === 'assigned') return worker.status !== 'busy' && worker.activeTasks > 0;
    return worker.status === 'available' && worker.activeTasks === 0;
};

const isIssueAssigned = (issue) =>
    Boolean(issue?.assignedWorkerId || issue?.assignedWorker);

const mapIssueToReport = (issue) => {
    const urgency = URGENCY_META[issue.aiPriority] || URGENCY_META.medium;
    const statusInfo = STATUS_META[issue.status] || STATUS_META.pending;
    const assignedWorker = issue.assignedWorker;
    const isAssigned = isIssueAssigned(issue);

    return {
        id: issue.id,
        code: `SM-${issue.id}`,
        title: issue.title,
        dot: urgency.dot,
        location: issue.adressText,
        urgency: urgency.label,
        urgencyVariant: urgency.variant,
        status: issue.status,
        statusLabel: statusInfo.label,
        reported: formatTimeAgo(issue.createdAt),
        isAssigned,
        supportCount: Number(issue.supportCount || 1),
        assignedWorkerName: assignedWorker?.name || null,
        assigned: assignedWorker ? [getInitials(assignedWorker.name)] : null,
        statusNote: assignedWorker ? assignedWorker.name : statusInfo.note,
        raw: issue,
    };
};

export default function AdminReports({ initialIssueId = null }) {
    const [issues, setIssues] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [urgencyFilter, setUrgencyFilter] = useState('any');
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedId, setSelectedId] = useState(initialIssueId);
    const [detail, setDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState('');

    const [assignIssueId, setAssignIssueId] = useState(null);
    const [assignIssue, setAssignIssue] = useState(null);
    const [workers, setWorkers] = useState([]);
    const [workersLoading, setWorkersLoading] = useState(false);
    const [workersError, setWorkersError] = useState('');
    const [workerStatusFilter, setWorkerStatusFilter] = useState('all');
    const [workerSearch, setWorkerSearch] = useState('');
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [assignLoading, setAssignLoading] = useState(false);
    const [assignError, setAssignError] = useState('');
    const [assignSuccess, setAssignSuccess] = useState('');

    const [resolutionModal, setResolutionModal] = useState(null);
    const [resolutionLoading, setResolutionLoading] = useState(false);
    const [resolutionError, setResolutionError] = useState('');

    const fetchIssues = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const params = {};

            if (categoryFilter !== 'all') params.categoryId = categoryFilter;
            if (urgencyFilter !== 'any') params.aiPriority = urgencyFilter;
            if (statusFilter !== 'all') params.status = statusFilter;
            if (searchQuery.trim()) params.search = searchQuery.trim();

            const response = await API.get('/issues', { params });
            const mapped = response.data.map(mapIssueToReport);
            setIssues(mapped);

            setSelectedId((prev) => {
                if (prev && mapped.some((item) => item.id === prev)) return prev;
                return null;
            });
        } catch (err) {
            console.error('Raporlar yüklenemedi:', err);
            setError('Raporlar yüklenirken bir hata oluştu.');
            setIssues([]);
            setSelectedId(null);
        } finally {
            setLoading(false);
        }
    }, [categoryFilter, urgencyFilter, statusFilter, searchQuery]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await API.get('/categories');
                setCategories(Array.isArray(response.data) ? response.data : []);
            } catch (err) {
                console.error('Kategoriler yüklenemedi:', err);
            }
        };

        fetchCategories();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchIssues();
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchIssues]);

    const fetchDetail = useCallback(async () => {
        if (!selectedId) {
            setDetail(null);
            setDetailError('');
            return;
        }

        setDetailLoading(true);
        setDetailError('');

        try {
            const response = await API.get(`/issues/${selectedId}`);
            setDetail(response.data);
        } catch (err) {
            console.error('Rapor detayı yüklenemedi:', err);
            setDetailError('Rapor detayı yüklenirken bir hata oluştu.');
            setDetail(null);
        } finally {
            setDetailLoading(false);
        }
    }, [selectedId]);

    useEffect(() => {
        fetchDetail();
    }, [fetchDetail]);

    const fetchAssignData = useCallback(async (issueId) => {
        setWorkersLoading(true);
        setWorkersError('');
        setAssignError('');
        setAssignSuccess('');
        setSelectedStaff(null);

        try {
            const [issueResponse, workersResponse] = await Promise.all([
                API.get(`/issues/${issueId}`),
                API.get('/users/workers'),
            ]);
            setAssignIssue(issueResponse.data);

            if (isIssueAssigned(issueResponse.data)) {
                setWorkersError('Bu görev zaten bir personele atanmış.');
                setWorkers([]);
                return;
            }

            setWorkers(Array.isArray(workersResponse.data) ? workersResponse.data : []);
        } catch (err) {
            console.error('Atama verisi yüklenemedi:', err);
            setWorkersError('Personel listesi yüklenirken bir hata oluştu.');
            setAssignIssue(null);
            setWorkers([]);
        } finally {
            setWorkersLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!assignIssueId) {
            setAssignIssue(null);
            setWorkers([]);
            setSelectedStaff(null);
            setAssignError('');
            setAssignSuccess('');
            return;
        }

        fetchAssignData(assignIssueId);
    }, [assignIssueId, fetchAssignData]);

    const filteredWorkers = useMemo(() => {
        const term = workerSearch.trim().toLowerCase();

        return workers.filter((worker) => {
            const matchesSearch =
                !term ||
                worker.name.toLowerCase().includes(term) ||
                worker.email.toLowerCase().includes(term) ||
                String(worker.id).includes(term);

            return matchesSearch && matchesStatusFilter(worker, workerStatusFilter);
        });
    }, [workers, workerSearch, workerStatusFilter]);

    const availableWorkersCount = workers.filter(
        (worker) => worker.status === 'available' && worker.activeTasks === 0
    ).length;

    const isWorkerAssignable = (person) =>
        person.status !== 'busy' && (person.activeTasks ?? 0) === 0;

    const handleSelectReport = (report) => {
        setSelectedId(report.id);
    };

    const handleAssignClick = (event, report) => {
        event.stopPropagation();

        if (report.isAssigned || isIssueAssigned(report.raw)) {
            return;
        }

        setWorkerStatusFilter('available');
        setWorkerSearch('');
        setAssignIssueId(report.id);
    };

    const handleOpenResolutionModal = async (event, report) => {
        event.stopPropagation();

        setResolutionModal({ id: report.id, code: report.code, title: report.title });
        setResolutionLoading(true);
        setResolutionError('');

        try {
            const response = await API.get(`/issues/${report.id}`);
            setResolutionModal({
                id: report.id,
                code: report.code,
                title: report.title,
                issue: response.data,
            });
        } catch (err) {
            console.error('Çözüm detayı yüklenemedi:', err);
            setResolutionError('Çözüm detayı yüklenirken bir hata oluştu.');
        } finally {
            setResolutionLoading(false);
        }
    };

    const handleCloseResolutionModal = () => {
        setResolutionModal(null);
        setResolutionLoading(false);
        setResolutionError('');
    };

    const handleCloseDetail = () => {
        setSelectedId(null);
        setDetail(null);
    };

    const handleCloseAssignPanel = () => {
        setAssignIssueId(null);
        setWorkerStatusFilter('all');
        setWorkerSearch('');
    };

    const handleBackFromAssign = () => {
        if (selectedId === assignIssueId) {
            handleCloseAssignPanel();
            return;
        }
        handleCloseAssignPanel();
    };

    const showList = !selectedId && !assignIssueId;
    const showDetail = selectedId && !assignIssueId;
    const showAssign = Boolean(assignIssueId);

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
            await fetchIssues();

            if (selectedId === assignIssueId) {
                const detailResponse = await API.get(`/issues/${assignIssueId}`);
                setDetail(detailResponse.data);
            }

            setSelectedStaff(null);
            handleCloseAssignPanel();
        } catch (err) {
            setAssignError(
                err.response?.data?.error ||
                    err.response?.data?.hata ||
                    'Personel atanırken bir hata oluştu.'
            );
        } finally {
            setAssignLoading(false);
        }
    };

    const urgencyIcon = (variant) => {
        if (variant === 'critical') return '⚠ ';
        if (variant === 'medium') return 'ⓘ ';
        return '⚙ ';
    };

    const coordinates = detail ? getCoordinates(detail) : null;
    const imageUrl = detail ? getUploadUrl(detail.photoUrl || detail.imageUrl) : null;
    const detailStatus = STATUS_META[detail?.status] || STATUS_META.pending;
    const detailUrgency = URGENCY_META[detail?.aiPriority] || URGENCY_META.medium;
    const detailAssigned = detail ? isIssueAssigned(detail) : false;

    return (
        <div className="admin-reports">
            {showList && (
                <>
                    <div className="reports-page-header">
                        <div className="reports-title-row">
                            <h1>Aktif Raporlar</h1>
                        </div>
                        <div className="reports-header-actions">
                            <div className="reports-search">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.3-4.3" />
                                </svg>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="ID, başlık veya adres ara..."
                                    aria-label="ID, başlık veya adres ara"
                                />
                            </div>
                            <button type="button" className="reports-bell-btn" aria-label="Bildirimler">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <div className="reports-main">
                        <div className="reports-filters">
                            <div className="filter-group">
                                <label>Kategori</label>
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                >
                                    <option value="all">Tüm Kategoriler</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="filter-group">
                                <label>Aciliyet</label>
                                <select
                                    value={urgencyFilter}
                                    onChange={(e) => setUrgencyFilter(e.target.value)}
                                >
                                    <option value="any">Tümü</option>
                                    <option value="high">Kritik</option>
                                    <option value="medium">Orta</option>
                                    <option value="low">Düşük</option>
                                </select>
                            </div>
                            <div className="filter-group">
                                <label>Durum</label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                >
                                    <option value="all">Tüm Durumlar</option>
                                    <option value="pending">Beklemede</option>
                                    <option value="assigned">Atandı</option>
                                    <option value="in_progress">İşlemde</option>
                                    <option value="resolved">Çözüldü</option>
                                </select>
                            </div>
                            <div className="reports-active-badge">
                                {loading ? '...' : `${issues.length} Rapor`}
                            </div>
                        </div>

                        {error && <p className="reports-error">{error}</p>}

                        <div className="reports-list">
                            {loading ? (
                                <div className="reports-empty">Raporlar yükleniyor...</div>
                            ) : issues.length === 0 ? (
                                <div className="reports-empty">Filtreye uygun rapor bulunamadı.</div>
                            ) : (
                                issues.map((report) => (
                                    <article
                                        key={report.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => handleSelectReport(report)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                handleSelectReport(report);
                                            }
                                        }}
                                        className="report-card"
                                    >
                                        <div className="report-card-header">
                                            <div className="report-title-row">
                                                <span className={`report-dot ${report.dot}`}></span>
                                                <h3>{report.title}</h3>
                                            </div>
                                            <span className="report-id">
                                                {report.supportCount > 1 ? `${report.supportCount} bildirim · ` : ''}
                                                {report.code}
                                            </span>
                                        </div>

                                        <div className="report-card-body">
                                            <div className="report-field">
                                                <span className="field-label">KONUM</span>
                                                <p>{report.location}</p>
                                            </div>
                                            <div className="report-field">
                                                <span className="field-label">ACİLİYET</span>
                                                <span className={`urgency-badge ${report.urgencyVariant}`}>
                                                    {urgencyIcon(report.urgencyVariant)}
                                                    {report.urgency}
                                                </span>
                                            </div>
                                            <div className="report-field">
                                                <span className="field-label">DURUM</span>
                                                <p>{report.statusLabel}</p>
                                            </div>
                                            <div className="report-field">
                                                <span className="field-label">BİLDİRİLDİ</span>
                                                <p>{report.reported}</p>
                                            </div>
                                        </div>

                                        <div className="report-card-footer">
                                            <div className="report-footer-left">
                                                {report.isAssigned ? (
                                                    <div className="report-assigned-info">
                                                        <span className="report-assigned-badge">Personel Atandı</span>
                                                        <span className="report-assigned-name">{report.assignedWorkerName}</span>
                                                    </div>
                                                ) : (
                                                    <span className="status-note">{report.statusNote}</span>
                                                )}
                                            </div>
                                            {!report.isAssigned && (
                                                <button
                                                    type="button"
                                                    className="assign-btn assign-btn--solid"
                                                    onClick={(e) => handleAssignClick(e, report)}
                                                >
                                                    PERSONEL ATA
                                                </button>
                                            )}
                                            {report.status === 'resolved' && (
                                                <button
                                                    type="button"
                                                    className="assign-btn assign-btn--outline"
                                                    onClick={(e) => handleOpenResolutionModal(e, report)}
                                                >
                                                    ÇÖZÜM DETAYI
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}

            {showDetail && (
                <div className="reports-fullscreen-view">
                    <div className="reports-fullscreen-topbar">
                        <button type="button" className="reports-back-btn" onClick={handleCloseDetail}>
                            ← Raporlara Dön
                        </button>
                        <span className="detail-panel-label">Rapor Detayı</span>
                    </div>

                    {detailLoading ? (
                        <div className="detail-panel-empty">Detay yükleniyor...</div>
                    ) : detailError ? (
                        <div className="detail-panel-empty detail-panel-empty--error">{detailError}</div>
                    ) : detail ? (
                        <div className="detail-panel-content detail-panel-content--full">
                            <div className="detail-badges">
                                <span className="detail-code">SM-{detail.id}</span>
                                {Number(detail.supportCount) > 1 && (
                                    <span className="urgency-badge medium">
                                        {detail.supportCount} vatandaş bildirdi
                                    </span>
                                )}
                                <span className={`detail-status-badge status-${detail.status}`}>
                                    {detailStatus.label}
                                </span>
                                <span className={`urgency-badge ${detailUrgency.variant}`}>
                                    {detailUrgency.label}
                                </span>
                            </div>

                            <h2 className="detail-title">{detail.title}</h2>
                            <p className="detail-description">{detail.description}</p>

                            {imageUrl && (
                                <div className="detail-image-wrap">
                                    <img src={imageUrl} alt={detail.title} className="detail-image" />
                                </div>
                            )}

                            <div className="detail-info-grid detail-info-grid--full">
                                <div className="detail-info-item">
                                    <span className="detail-info-label">Kategori</span>
                                    <span className="detail-info-value">{resolveIssueCategoryName(detail)}</span>
                                </div>
                                <div className="detail-info-item">
                                    <span className="detail-info-label">Aciliyet</span>
                                    <span className="detail-info-value">
                                        {PRIORITY_LABELS[detail.aiPriority] || 'Orta'}
                                    </span>
                                </div>
                                <div className="detail-info-item">
                                    <span className="detail-info-label">Vatandaş</span>
                                    <span className="detail-info-value">{detail.citizen?.name || '—'}</span>
                                </div>
                                <div className="detail-info-item">
                                    <span className="detail-info-label">Atanan Personel</span>
                                    <span className="detail-info-value">
                                        {detail.assignedWorker?.name || 'Atanmadı'}
                                    </span>
                                </div>
                            </div>

                            <div className="detail-block">
                                <span className="detail-info-label">Adres</span>
                                <p className="detail-address">{detail.adressText}</p>
                            </div>

                            {coordinates && (
                                <div className="detail-block">
                                    <span className="detail-info-label">Koordinat</span>
                                    <code className="detail-coord">
                                        {coordinates.lat.toFixed(6)}° N, {coordinates.lng.toFixed(6)}° E
                                    </code>
                                </div>
                            )}

                            <div className="detail-dates">
                                <div>
                                    <span className="detail-info-label">Bildirim Tarihi</span>
                                    <p>{formatDate(detail.createdAt)}</p>
                                </div>
                                <div>
                                    <span className="detail-info-label">Son Güncelleme</span>
                                    <p>{formatDate(detail.updatedAt)}</p>
                                </div>
                            </div>

                            {detail.status === 'resolved' && (
                                <button
                                    type="button"
                                    className="detail-resolution-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setResolutionModal({
                                            id: detail.id,
                                            code: `SM-${detail.id}`,
                                            title: detail.title,
                                            issue: detail,
                                        });
                                        setResolutionLoading(false);
                                        setResolutionError('');
                                    }}
                                >
                                    ÇÖZÜM DETAYINI GÖR
                                </button>
                            )}

                            {detail.citizen?.email && (
                                <div className="detail-block">
                                    <span className="detail-info-label">İletişim</span>
                                    <p className="detail-contact">{detail.citizen.email}</p>
                                </div>
                            )}

                            {detailAssigned ? (
                                <div className="detail-assigned-banner">
                                    <span className="report-assigned-badge">Personel Atandı</span>
                                    <strong>{detail.assignedWorker?.name}</strong>
                                    <p>Bu görev başka bir personele tekrar atanamaz.</p>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    className="detail-assign-btn"
                                    onClick={() => {
                                        setWorkerStatusFilter('available');
                                        setWorkerSearch('');
                                        setAssignIssueId(selectedId);
                                    }}
                                >
                                    PERSONEL ATA
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="detail-panel-empty">Rapor bulunamadı.</div>
                    )}
                </div>
            )}

            {showAssign && (
                <div className="reports-fullscreen-view reports-fullscreen-view--assign">
                    <div className="reports-fullscreen-topbar">
                        <button type="button" className="reports-back-btn" onClick={handleBackFromAssign}>
                            ← {selectedId === assignIssueId ? 'Rapor Detayına Dön' : 'Raporlara Dön'}
                        </button>
                        <h2 className="reports-fullscreen-title">Personel Ata</h2>
                    </div>

                    {assignIssue && isIssueAssigned(assignIssue) ? (
                        <div className="detail-assigned-banner detail-assigned-banner--full">
                            <span className="report-assigned-badge">Personel Atandı</span>
                            <strong>{assignIssue.assignedWorker?.name}</strong>
                            <p>Bu görev zaten atanmış. Tekrar atama yapılamaz.</p>
                            <button type="button" className="reports-back-btn" onClick={handleBackFromAssign}>
                                Geri Dön
                            </button>
                        </div>
                    ) : (
                        <>
                    {assignIssue && (
                        <div className="selected-report-box selected-report-box--full">
                            <span className="selected-report-id">SM-{assignIssue.id}</span>
                            <strong>{assignIssue.title}</strong>
                            <p>{assignIssue.adressText}</p>
                        </div>
                    )}

                    <div className="assign-toolbar">
                        <div className="staff-section-header">
                            <span>SAHA PERSONELİ</span>
                            <span className="staff-online-badge">
                                {workersLoading ? '...' : `${availableWorkersCount} müsait`}
                            </span>
                        </div>

                        <div className="assign-worker-filters">
                            {STATUS_FILTERS.map((filter) => (
                                <button
                                    key={filter.id}
                                    type="button"
                                    className={`assign-worker-filter ${
                                        workerStatusFilter === filter.id ? 'active' : ''
                                    }`}
                                    onClick={() => setWorkerStatusFilter(filter.id)}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>

                        <div className="assign-worker-search">
                            <input
                                type="text"
                                value={workerSearch}
                                onChange={(e) => setWorkerSearch(e.target.value)}
                                placeholder="Personel adı veya e-posta ara..."
                                aria-label="Personel ara"
                            />
                        </div>
                    </div>

                    {workersError && <p className="assign-error">{workersError}</p>}

                    <div className="staff-grid">
                        {workersLoading ? (
                            <div className="reports-empty">Personel yükleniyor...</div>
                        ) : filteredWorkers.length === 0 ? (
                            <div className="reports-empty">Atanabilecek müsait personel bulunamadı.</div>
                        ) : (
                            filteredWorkers.map((person) => {
                                const assignable = isWorkerAssignable(person);

                                return (
                                    <button
                                        key={person.id}
                                        type="button"
                                        className={`staff-item staff-item--card ${
                                            selectedStaff?.id === person.id ? 'selected' : ''
                                        } ${!assignable ? 'staff-item--disabled' : ''}`}
                                        onClick={() => assignable && setSelectedStaff(person)}
                                        disabled={!assignable}
                                        title={
                                            !assignable
                                                ? 'Meşgul personel yeni göreve atanamaz'
                                                : undefined
                                        }
                                    >
                                        <span className="staff-avatar">{getInitials(person.name)}</span>
                                        <div className="staff-info">
                                            <strong>{person.name}</strong>
                                            <span>{person.email}</span>
                                        </div>
                                        <div className="staff-status-col">
                                            <span className={`staff-status ${getWorkerStatusClass(person)}`}>
                                                {getWorkerStatusLabel(person)}
                                            </span>
                                            <small>{getWorkerTaskLabel(person)}</small>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {assignError && <p className="assign-error">{assignError}</p>}
                    {assignSuccess && <p className="assign-success">{assignSuccess}</p>}

                    <button
                        type="button"
                        className="send-assignment-btn send-assignment-btn--full"
                        onClick={handleAssignSubmit}
                        disabled={
                            !selectedStaff ||
                            assignLoading ||
                            !isWorkerAssignable(selectedStaff)
                        }
                    >
                        {assignLoading ? 'ATANIYOR...' : 'ATA VE GÖNDER →'}
                    </button>
                        </>
                    )}
                </div>
            )}

            {resolutionModal && (
                <div
                    className="resolution-modal-backdrop"
                    onClick={handleCloseResolutionModal}
                    role="presentation"
                >
                    <div
                        className="resolution-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="resolution-modal-title"
                    >
                        <div className="resolution-modal-header">
                            <div>
                                <span className="resolution-modal-code">{resolutionModal.code}</span>
                                <h3 id="resolution-modal-title">{resolutionModal.title}</h3>
                            </div>
                            <button
                                type="button"
                                className="resolution-modal-close"
                                onClick={handleCloseResolutionModal}
                                aria-label="Kapat"
                            >
                                ×
                            </button>
                        </div>

                        {resolutionLoading ? (
                            <p className="resolution-modal-empty">Çözüm detayı yükleniyor...</p>
                        ) : resolutionError ? (
                            <p className="resolution-modal-empty resolution-modal-empty--error">{resolutionError}</p>
                        ) : resolutionModal.issue ? (
                            <div className="resolution-modal-body">
                                <div className="resolution-modal-meta">
                                    <div>
                                        <span className="detail-info-label">Personel</span>
                                        <p className="resolution-modal-value">
                                            {resolutionModal.issue.assignedWorker?.name || '—'}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="detail-info-label">Tamamlanma</span>
                                        <p className="resolution-modal-value">
                                            {formatDate(resolutionModal.issue.updatedAt)}
                                        </p>
                                    </div>
                                </div>

                                {resolutionModal.issue.resolutionNotes ? (
                                    <div className="resolution-modal-section">
                                        <span className="detail-info-label">Personel Açıklaması</span>
                                        <p className="resolution-modal-notes">{resolutionModal.issue.resolutionNotes}</p>
                                    </div>
                                ) : (
                                    <p className="resolution-modal-empty">Personel açıklama eklemedi.</p>
                                )}

                                {resolutionModal.issue.resolutionPhotoUrl ? (
                                    <div className="resolution-modal-section">
                                        <span className="detail-info-label">Tamamlama Fotoğrafı</span>
                                        <div className="detail-image-wrap">
                                            <img
                                                src={getUploadUrl(resolutionModal.issue.resolutionPhotoUrl)}
                                                alt="Tamamlama fotoğrafı"
                                                className="detail-image resolution-modal-image"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <p className="resolution-modal-empty">Personel fotoğraf yüklemedi.</p>
                                )}
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
}
