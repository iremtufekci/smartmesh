import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import './PersonnelTasks.css';

const PRIORITY_LABELS = {
    high: 'YÜKSEK',
    medium: 'ORTA',
    low: 'DÜŞÜK',
};

const STATUS_LABELS = {
    pending: { label: 'Atandı', className: 'assigned' },
    assigned: { label: 'Atandı', className: 'assigned' },
    in_progress: { label: 'İşlemde', className: 'in-progress' },
    resolved: { label: 'Tamamlandı', className: 'completed' },
};

const isActiveTask = (task) => task?.status !== 'resolved';
const isCompletedTask = (task) => task?.status === 'resolved';

const normalizeTasks = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.issues)) return payload.issues;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const getCategoryIcon = (name = '') => {
    const value = name.toLowerCase();
    if (value.includes('su') || value.includes('kanal')) return 'water';
    if (value.includes('elektrik')) return 'bolt';
    if (value.includes('fiber')) return 'fiber';
    return 'infra';
};

const getPriorityDot = (priority) => {
    if (priority === 'high') return 'red';
    if (priority === 'medium') return 'blue';
    return 'gray';
};

const formatDate = (dateString) =>
    new Date(dateString).toLocaleString('tr-TR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

function CategoryIcon({ type }) {
    if (type === 'water') {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
        );
    }
    if (type === 'bolt') {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
        );
    }
    if (type === 'fiber') {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12h16M4 12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2M4 12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2" />
            </svg>
        );
    }
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M9 21V9" />
        </svg>
    );
}

function TasksTable({
    tasks,
    emptyMessage,
    onInspect,
    actionLoadingId,
    onStartProgress,
    onComplete,
}) {
    if (tasks.length === 0) {
        return <div className="personnel-tasks-empty">{emptyMessage}</div>;
    }

    return (
        <table className="personnel-tasks-table">
            <thead>
                <tr>
                    <th>GÖREV ID</th>
                    <th>KATEGORİ</th>
                    <th>KONUM</th>
                    <th>ÖNCELİK</th>
                    <th>ATANMA TARİHİ</th>
                    <th>DURUM</th>
                    <th>İŞLEM</th>
                </tr>
            </thead>
            <tbody>
                {tasks.map((task) => {
                    const categoryName = resolveIssueCategoryName(task);
                    const categoryIcon = getCategoryIcon(categoryName);
                    const priority = task.aiPriority || 'medium';
                    const isCompleted = task.status === 'resolved';
                    const isInProgress = task.status === 'in_progress';
                    const statusInfo = STATUS_LABELS[task.status] || STATUS_LABELS.assigned;
                    const isActionLoading = actionLoadingId === task.id;

                    return (
                        <tr key={task.id}>
                            <td>
                                <span
                                    className={`personnel-tasks-dot ${getPriorityDot(priority)}`}
                                    aria-hidden="true"
                                />
                                <span className="personnel-tasks-id">SM-{task.id}</span>
                            </td>
                            <td>
                                <span className="personnel-tasks-category">
                                    <CategoryIcon type={categoryIcon} />
                                    {categoryName}
                                </span>
                            </td>
                            <td>
                                <span className="personnel-tasks-location">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                        <circle cx="12" cy="10" r="3" />
                                    </svg>
                                    {task.adressText}
                                </span>
                            </td>
                            <td>
                                <span className={`personnel-tasks-priority ${priority}`}>
                                    {PRIORITY_LABELS[priority] || priority}
                                </span>
                            </td>
                            <td>
                                <span className="personnel-tasks-due">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                    {formatDate(task.updatedAt || task.createdAt)}
                                </span>
                            </td>
                            <td>
                                <span className={`personnel-tasks-status-badge ${statusInfo.className}`}>
                                    {statusInfo.label}
                                </span>
                            </td>
                            <td>
                                <div className="personnel-tasks-actions">
                                    {!isCompleted && (
                                        <>
                                            <button
                                                type="button"
                                                className="personnel-tasks-btn personnel-tasks-btn--primary"
                                                onClick={() => onInspect?.(task.id)}
                                            >
                                                İncele
                                            </button>
                                            {!isInProgress && (
                                                <button
                                                    type="button"
                                                    className="personnel-tasks-btn personnel-tasks-btn--outline"
                                                    onClick={() => onStartProgress(task.id)}
                                                    disabled={isActionLoading}
                                                >
                                                    {isActionLoading ? '...' : 'İşleme Al'}
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="personnel-tasks-btn personnel-tasks-btn--success"
                                                onClick={() => onComplete(task)}
                                                disabled={isActionLoading}
                                            >
                                                Tamamlandı
                                            </button>
                                        </>
                                    )}
                                    {isCompleted && (
                                        <button
                                            type="button"
                                            className="personnel-tasks-btn personnel-tasks-btn--primary"
                                            onClick={() => onInspect?.(task.id)}
                                        >
                                            İncele
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

export default function PersonnelTasks({ onInspect }) {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [completeModalTask, setCompleteModalTask] = useState(null);
    const [completeNotes, setCompleteNotes] = useState('');
    const [completePhoto, setCompletePhoto] = useState(null);
    const [completePhotoPreview, setCompletePhotoPreview] = useState('');
    const [completeError, setCompleteError] = useState('');
    const [completeSubmitting, setCompleteSubmitting] = useState(false);

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/issues/my');
            setTasks(normalizeTasks(response.data));
        } catch (err) {
            console.error('Personel görevleri yüklenemedi:', err);
            setError(
                err.response?.data?.hata ||
                    err.response?.data?.error ||
                    'Görevler yüklenirken bir hata oluştu.'
            );
            setTasks([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    useEffect(() => {
        return () => {
            if (completePhotoPreview) {
                URL.revokeObjectURL(completePhotoPreview);
            }
        };
    }, [completePhotoPreview]);

    const handleStartProgress = async (taskId) => {
        setActionLoadingId(taskId);
        setError('');

        try {
            await API.patch(`/issues/${taskId}/start`);
            await fetchTasks();
        } catch (err) {
            setError(err.response?.data?.error || err.response?.data?.hata || 'Görev işleme alınamadı.');
        } finally {
            setActionLoadingId(null);
        }
    };

    const openCompleteModal = (task) => {
        setCompleteModalTask(task);
        setCompleteNotes('');
        setCompletePhoto(null);
        setCompletePhotoPreview('');
        setCompleteError('');
    };

    const closeCompleteModal = () => {
        if (completePhotoPreview) {
            URL.revokeObjectURL(completePhotoPreview);
        }
        setCompleteModalTask(null);
        setCompleteNotes('');
        setCompletePhoto(null);
        setCompletePhotoPreview('');
        setCompleteError('');
    };

    const handleCompletePhotoSelect = (file) => {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setCompleteError('Sadece görsel dosyası yükleyebilirsiniz.');
            return;
        }
        if (file.size > MAX_IMAGE_SIZE) {
            setCompleteError('Görsel en fazla 10MB olabilir.');
            return;
        }

        if (completePhotoPreview) {
            URL.revokeObjectURL(completePhotoPreview);
        }

        setCompletePhoto(file);
        setCompletePhotoPreview(URL.createObjectURL(file));
        setCompleteError('');
    };

    const handleCompleteSubmit = async () => {
        if (!completeModalTask) return;

        if (!completePhoto) {
            setCompleteError('Tamamlama fotoğrafı zorunludur.');
            return;
        }
        if (!completeNotes.trim()) {
            setCompleteError('Tamamlama açıklaması zorunludur.');
            return;
        }

        setCompleteSubmitting(true);
        setCompleteError('');

        try {
            const formData = new FormData();
            formData.append('image', completePhoto);
            formData.append('resolutionNotes', completeNotes.trim());

            await API.patch(`/issues/${completeModalTask.id}/complete`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            closeCompleteModal();
            await fetchTasks();
        } catch (err) {
            setCompleteError(
                err.response?.data?.error || err.response?.data?.hata || 'Görev tamamlanamadı.'
            );
        } finally {
            setCompleteSubmitting(false);
        }
    };

    const filterByPriority = useCallback(
        (task) => priorityFilter === 'all' || task.aiPriority === priorityFilter,
        [priorityFilter]
    );

    const activeTasks = useMemo(
        () => tasks.filter((task) => isActiveTask(task) && filterByPriority(task)),
        [tasks, filterByPriority]
    );

    const completedTasks = useMemo(
        () => tasks.filter((task) => isCompletedTask(task) && filterByPriority(task)),
        [tasks, filterByPriority]
    );

    return (
        <div className="personnel-tasks">
            <div className="personnel-tasks-header">
                <h1>Görevler</h1>
                <span className="personnel-tasks-field-id">SmartMesh Saha · Atanan Görevler</span>
            </div>

            <div className="personnel-tasks-toolbar">
                <div className="personnel-tasks-toolbar-right">
                    <select
                        className="personnel-tasks-priority-select"
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="all">Öncelik: Tümü</option>
                        <option value="high">Yüksek</option>
                        <option value="medium">Orta</option>
                        <option value="low">Düşük</option>
                    </select>
                    <button
                        type="button"
                        className="personnel-tasks-filter-icon"
                        aria-label="Yenile"
                        onClick={fetchTasks}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="23 4 23 10 17 10" />
                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                        </svg>
                    </button>
                </div>
            </div>

            {error && <p className="personnel-tasks-error">{error}</p>}

            {loading ? (
                <div className="personnel-tasks-empty">Görevler yükleniyor...</div>
            ) : (
                <>
            <section className="personnel-tasks-section">
                <div className="personnel-tasks-section-header">
                    <h2>Atandı / İşlemde</h2>
                    <span className="personnel-tasks-section-count">{activeTasks.length} görev</span>
                </div>
                <div className="personnel-tasks-table-card">
                    <div className="personnel-tasks-table-wrap">
                        <TasksTable
                            tasks={activeTasks}
                            emptyMessage={
                                tasks.length === 0
                                    ? 'Size atanmış görev bulunmuyor.'
                                    : 'Atandı veya işlemde görev bulunmuyor.'
                            }
                            onInspect={onInspect}
                            actionLoadingId={actionLoadingId}
                            onStartProgress={handleStartProgress}
                            onComplete={openCompleteModal}
                        />
                    </div>
                </div>
            </section>

            <section className="personnel-tasks-section personnel-tasks-section--completed">
                <div className="personnel-tasks-section-header">
                    <h2>Tamamlandı</h2>
                    <span className="personnel-tasks-section-count">{completedTasks.length} görev</span>
                </div>
                <div className="personnel-tasks-table-card">
                    <div className="personnel-tasks-table-wrap">
                        <TasksTable
                            tasks={completedTasks}
                            emptyMessage="Tamamlanan görev bulunmuyor."
                            onInspect={onInspect}
                            actionLoadingId={actionLoadingId}
                            onStartProgress={handleStartProgress}
                            onComplete={openCompleteModal}
                        />
                    </div>
                </div>
            </section>

            <div className="personnel-tasks-summary-bar">
                <span>
                    Toplam <strong>{tasks.length}</strong> görev ·{' '}
                    <strong>{activeTasks.length}</strong> aktif ·{' '}
                    <strong>{completedTasks.length}</strong> tamamlandı
                </span>
            </div>
                </>
            )}

            {completeModalTask && (
                <div className="personnel-complete-modal-backdrop" onClick={closeCompleteModal}>
                    <div
                        className="personnel-complete-modal"
                        onClick={(event) => event.stopPropagation()}
                        role="dialog"
                        aria-labelledby="complete-modal-title"
                    >
                        <h3 id="complete-modal-title">Görevi Tamamla</h3>
                        <p className="personnel-complete-modal-sub">
                            SM-{completeModalTask.id} · {completeModalTask.title}
                        </p>

                        <label className="personnel-complete-label" htmlFor="complete-notes">
                            Tamamlama Açıklaması
                        </label>
                        <textarea
                            id="complete-notes"
                            className="personnel-complete-textarea"
                            rows={4}
                            placeholder="Yapılan işlemi kısaca açıklayın..."
                            value={completeNotes}
                            onChange={(event) => setCompleteNotes(event.target.value)}
                        />

                        <label className="personnel-complete-label" htmlFor="complete-photo">
                            Saha Fotoğrafı
                        </label>
                        <input
                            id="complete-photo"
                            type="file"
                            accept="image/*"
                            className="personnel-complete-file"
                            onChange={(event) => handleCompletePhotoSelect(event.target.files?.[0])}
                        />

                        {completePhotoPreview && (
                            <img
                                src={completePhotoPreview}
                                alt="Tamamlama önizlemesi"
                                className="personnel-complete-preview"
                            />
                        )}

                        {completeError && (
                            <p className="personnel-complete-error">{completeError}</p>
                        )}

                        <div className="personnel-complete-actions">
                            <button
                                type="button"
                                className="personnel-tasks-btn personnel-tasks-btn--outline"
                                onClick={closeCompleteModal}
                                disabled={completeSubmitting}
                            >
                                İptal
                            </button>
                            <button
                                type="button"
                                className="personnel-tasks-btn personnel-tasks-btn--success"
                                onClick={handleCompleteSubmit}
                                disabled={completeSubmitting}
                            >
                                {completeSubmitting ? 'Kaydediliyor...' : 'Tamam'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
