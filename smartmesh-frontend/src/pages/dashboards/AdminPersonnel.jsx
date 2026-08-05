import { useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import './AdminPersonnel.css';

const STATUS_FILTERS = [
    { id: 'all', label: 'Tümü' },
    { id: 'available', label: 'Müsait' },
    { id: 'assigned', label: 'Atandı' },
    { id: 'busy', label: 'Meşgul' },
];

const ISSUE_STATUS_LABELS = {
    pending: 'Beklemede',
    assigned: 'Atandı',
    in_progress: 'İşlemde',
    resolved: 'Çözüldü',
};

const getInitials = (name = '') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || '?';

const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const getWorkerStatusLabel = (worker) => {
    if (worker.status === 'busy') return 'MEŞGUL';
    if (worker.activeTasks > 0) return 'ATANDI';
    return 'MÜSAİT';
};

const getWorkerStatusClass = (worker) => {
    if (worker.status === 'busy') return 'busy';
    if (worker.activeTasks > 0) return 'assigned';
    return 'available';
};

const matchesStatusFilter = (worker, filter) => {
    if (filter === 'all') return true;
    if (filter === 'busy') return worker.status === 'busy';
    if (filter === 'assigned') return worker.status !== 'busy' && worker.activeTasks > 0;
    return worker.status === 'available' && worker.activeTasks === 0;
};

export default function AdminPersonnel() {
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedWorker, setSelectedWorker] = useState(null);
    const [workerIssues, setWorkerIssues] = useState([]);
    const [issuesLoading, setIssuesLoading] = useState(false);

    useEffect(() => {
        const fetchWorkers = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await API.get('/users/workers');
                const data = Array.isArray(response.data) ? response.data : [];
                setWorkers(data);
                setSelectedWorker((prev) => {
                    if (!prev) return null;
                    return data.find((item) => item.id === prev.id) || null;
                });
            } catch (err) {
                console.error('Personel listesi yüklenemedi:', err);
                setError('Personel listesi yüklenirken bir hata oluştu.');
                setWorkers([]);
                setSelectedWorker(null);
            } finally {
                setLoading(false);
            }
        };

        fetchWorkers();
    }, []);

    useEffect(() => {
        if (!selectedWorker?.id) {
            setWorkerIssues([]);
            return;
        }

        const fetchWorkerIssues = async () => {
            setIssuesLoading(true);

            try {
                const response = await API.get('/issues', {
                    params: { assignedWorkerId: selectedWorker.id },
                });
                setWorkerIssues(Array.isArray(response.data) ? response.data : []);
            } catch (err) {
                console.error('Personel görevleri yüklenemedi:', err);
                setWorkerIssues([]);
            } finally {
                setIssuesLoading(false);
            }
        };

        fetchWorkerIssues();
    }, [selectedWorker?.id]);

    const filteredWorkers = useMemo(() => {
        const term = searchQuery.trim().toLowerCase();

        return workers.filter((worker) => {
            const matchesSearch =
                !term ||
                worker.name.toLowerCase().includes(term) ||
                worker.email.toLowerCase().includes(term) ||
                String(worker.id).includes(term);

            return matchesSearch && matchesStatusFilter(worker, statusFilter);
        });
    }, [workers, searchQuery, statusFilter]);

    const stats = useMemo(() => {
        const available = workers.filter(
            (worker) => worker.status === 'available' && worker.activeTasks === 0
        ).length;
        const busy = workers.filter((worker) => worker.status === 'busy').length;
        const assigned = workers.filter(
            (worker) => worker.status !== 'busy' && worker.activeTasks > 0
        ).length;

        return {
            total: workers.length,
            available,
            busy,
            assigned,
        };
    }, [workers]);

    const activeIssues = workerIssues.filter(
        (issue) => issue.status === 'assigned' || issue.status === 'in_progress'
    );
    const completedIssues = workerIssues.filter((issue) => issue.status === 'resolved');

    return (
        <div className="admin-personnel">
            <div className="personnel-page-header">
                <div>
                    <span className="personnel-breadcrumb">Personel Yönetimi</span>
                    <h1>Saha Personeli</h1>
                    <p>Çalışan saha personelini görüntüleyin ve profillerini inceleyin.</p>
                </div>
            </div>

            <div className="personnel-metrics">
                <div className="metric-card">
                    <span className="metric-label">Toplam Personel</span>
                    <div className="metric-value-row">
                        <h2>{loading ? '...' : stats.total}</h2>
                    </div>
                    <div className="metric-bar metric-bar--navy"></div>
                </div>
                <div className="metric-card">
                    <span className="metric-label">Müsait</span>
                    <div className="metric-value-row">
                        <h2>{loading ? '...' : stats.available}</h2>
                    </div>
                    <div className="metric-bar metric-bar--blue"></div>
                </div>
                <div className="metric-card">
                    <span className="metric-label">Atandı</span>
                    <div className="metric-value-row">
                        <h2>{loading ? '...' : stats.assigned}</h2>
                    </div>
                    <div className="metric-bar metric-bar--blue"></div>
                </div>
                <div className="metric-card">
                    <span className="metric-label">Meşgul</span>
                    <div className="metric-value-row">
                        <h2>{loading ? '...' : stats.busy}</h2>
                    </div>
                    <div className="metric-bar metric-bar--red"></div>
                </div>
            </div>

            <div className={`personnel-layout ${!loading && workers.length > 0 ? 'panel-open' : ''}`}>
                <div className="accounts-section">
                    <div className="accounts-header">
                        <h3>Çalışan Personeller</h3>
                        <div className="accounts-search">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Ad, e-posta veya ID ara..."
                                aria-label="Personel ara"
                            />
                        </div>
                        <div className="accounts-filters">
                            {STATUS_FILTERS.map((filter) => (
                                <button
                                    key={filter.id}
                                    type="button"
                                    className={`filter-tab ${statusFilter === filter.id ? 'active' : ''}`}
                                    onClick={() => setStatusFilter(filter.id)}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && <p className="personnel-error">{error}</p>}

                    <div className="accounts-table-wrap">
                        {loading ? (
                            <div className="personnel-empty">Personel listesi yükleniyor...</div>
                        ) : filteredWorkers.length === 0 ? (
                            <div className="personnel-empty">Filtreye uygun personel bulunamadı.</div>
                        ) : (
                            <table className="accounts-table">
                                <thead>
                                    <tr>
                                        <th>PERSONEL</th>
                                        <th>E-POSTA</th>
                                        <th>DURUM</th>
                                        <th>GÖREV</th>
                                        <th>İŞLEM</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredWorkers.map((worker) => (
                                        <tr
                                            key={worker.id}
                                            className={selectedWorker?.id === worker.id ? 'selected-row' : ''}
                                            onClick={() => setSelectedWorker(worker)}
                                        >
                                            <td>
                                                <div className="identity-cell">
                                                    <span className="user-avatar-cell">{getInitials(worker.name)}</span>
                                                    <div>
                                                        <strong>{worker.name}</strong>
                                                        <span className="user-id">SM-{worker.id}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="email-cell">{worker.email}</td>
                                            <td>
                                                <span className={`worker-status-pill ${getWorkerStatusClass(worker)}`}>
                                                    {getWorkerStatusLabel(worker)}
                                                </span>
                                            </td>
                                            <td>
                                                {worker.inProgressTasks > 0
                                                    ? `${worker.inProgressTasks} devam eden`
                                                    : worker.activeTasks > 0
                                                        ? `${worker.activeTasks} atanan`
                                                        : '—'}
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="profile-btn"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        setSelectedWorker(worker);
                                                    }}
                                                >
                                                    Profili İncele
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div className="table-pagination">
                        <span>
                            {filteredWorkers.length} / {workers.length} personel gösteriliyor
                        </span>
                    </div>
                </div>

                {!selectedWorker && !loading && workers.length > 0 && (
                    <div className="worker-profile-placeholder">
                        <p>Detayları görmek için listeden bir personel seçin.</p>
                    </div>
                )}

                {selectedWorker && (
                    <aside className="worker-profile-panel">
                        <div className="profile-panel-header">
                            <span className="profile-panel-label">Personel Profili</span>
                            <button
                                type="button"
                                className="profile-close-btn"
                                onClick={() => setSelectedWorker(null)}
                                aria-label="Profili kapat"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="profile-hero">
                            <span className="profile-avatar">{getInitials(selectedWorker.name)}</span>
                            <div>
                                <span className="profile-code">SM-{selectedWorker.id}</span>
                                <h2>{selectedWorker.name}</h2>
                                <p>{selectedWorker.email}</p>
                            </div>
                        </div>

                        <div className="profile-info-grid">
                            <div className="profile-info-item">
                                <span>Durum</span>
                                <strong className={`worker-status-pill ${getWorkerStatusClass(selectedWorker)}`}>
                                    {getWorkerStatusLabel(selectedWorker)}
                                </strong>
                            </div>
                            <div className="profile-info-item">
                                <span>Rol</span>
                                <strong>Saha Personeli</strong>
                            </div>
                            <div className="profile-info-item">
                                <span>Atanan Görev</span>
                                <strong>{selectedWorker.activeTasks || 0}</strong>
                            </div>
                            <div className="profile-info-item">
                                <span>Devam Eden</span>
                                <strong>{selectedWorker.inProgressTasks || 0}</strong>
                            </div>
                        </div>

                        <div className="profile-meta">
                            <span>Kayıt Tarihi</span>
                            <p>{formatDate(selectedWorker.createdAt)}</p>
                        </div>

                        <div className="profile-tasks-section">
                            <div className="profile-section-header">
                                <h3>Aktif Görevler</h3>
                                <span>{activeIssues.length}</span>
                            </div>

                            {issuesLoading ? (
                                <div className="personnel-empty personnel-empty--compact">Görevler yükleniyor...</div>
                            ) : activeIssues.length === 0 ? (
                                <div className="personnel-empty personnel-empty--compact">Aktif görev bulunmuyor.</div>
                            ) : (
                                <div className="profile-task-list">
                                    {activeIssues.map((issue) => (
                                        <div key={issue.id} className="profile-task-item">
                                            <div className="profile-task-top">
                                                <strong>SM-{issue.id}</strong>
                                                <span className={`issue-status-pill status-${issue.status}`}>
                                                    {ISSUE_STATUS_LABELS[issue.status] || issue.status}
                                                </span>
                                            </div>
                                            <p>{issue.title}</p>
                                            <small>{issue.adressText}</small>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="profile-tasks-section">
                            <div className="profile-section-header">
                                <h3>Tamamlanan Görevler</h3>
                                <span>{completedIssues.length}</span>
                            </div>

                            {issuesLoading ? (
                                <div className="personnel-empty personnel-empty--compact">Görevler yükleniyor...</div>
                            ) : completedIssues.length === 0 ? (
                                <div className="personnel-empty personnel-empty--compact">Tamamlanan görev yok.</div>
                            ) : (
                                <div className="profile-task-list">
                                    {completedIssues.slice(0, 5).map((issue) => (
                                        <div key={issue.id} className="profile-task-item profile-task-item--done">
                                            <div className="profile-task-top">
                                                <strong>SM-{issue.id}</strong>
                                                <span className="issue-status-pill status-resolved">Çözüldü</span>
                                            </div>
                                            <p>{issue.title}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}
