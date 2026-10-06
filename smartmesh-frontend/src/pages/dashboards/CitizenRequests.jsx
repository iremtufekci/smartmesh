import { useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import './CitizenRequests.css';

const STATUS_FILTERS = ['Tümü', 'İşlemde', 'Tamamlandı', 'İptal Edildi'];
const REQUESTS_PER_PAGE = 10;

const ONGOING_STATUSES = ['pending', 'assigned', 'in_progress'];

const mapIssueStatus = (status) => {
    if (status === 'resolved') {
        return { label: 'Tamamlandı', variant: 'completed' };
    }
    if (status === 'cancelled') {
        return { label: 'İptal Edildi', variant: 'cancelled' };
    }
    return { label: 'İşlemde', variant: 'progress' };
};

const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const mapIssueToRequest = (issue) => {
    const statusInfo = mapIssueStatus(issue.status);

    return {
        id: issue.id,
        requestNo: `SM-${issue.id}`,
        status: statusInfo.label,
        statusVariant: statusInfo.variant,
        backendStatus: issue.status,
        category: resolveIssueCategoryName(issue),
        categoryId: issue.categoryId,
        date: formatDate(issue.createdAt),
        title: issue.title,
        description: issue.description || '',
    };
};

const matchesStatusFilter = (request, filter) => {
    if (filter === 'Tümü') return true;
    if (filter === 'İşlemde') return ONGOING_STATUSES.includes(request.backendStatus);
    if (filter === 'Tamamlandı') return request.backendStatus === 'resolved';
    if (filter === 'İptal Edildi') return request.backendStatus === 'cancelled';
    return true;
};

export default function CitizenRequests({ onCreateRequest, onViewDetail }) {
    const [activeFilter, setActiveFilter] = useState('Tümü');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const fetchMyIssues = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await API.get('/issues/my');
                setRequests(response.data.map(mapIssueToRequest));
            } catch (err) {
                console.error('Talepler yüklenemedi:', err);
                setError('Talepleriniz yüklenirken bir hata oluştu.');
                setRequests([]);
            } finally {
                setLoading(false);
            }
        };

        fetchMyIssues();
    }, []);

    const categoryOptions = useMemo(() => {
        const unique = [...new Set(requests.map((req) => req.category).filter(Boolean))];
        return unique.sort((a, b) => a.localeCompare(b, 'tr-TR'));
    }, [requests]);

    const filteredRequests = useMemo(() => {
        return requests.filter((req) => {
            const statusMatch = matchesStatusFilter(req, activeFilter);
            const categoryMatch =
                categoryFilter === 'all' ||
                String(req.categoryId) === categoryFilter ||
                req.category.toLowerCase().includes(categoryFilter.toLowerCase());
            return statusMatch && categoryMatch;
        });
    }, [requests, activeFilter, categoryFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredRequests.length / REQUESTS_PER_PAGE));

    const paginatedRequests = useMemo(() => {
        const start = (currentPage - 1) * REQUESTS_PER_PAGE;
        return filteredRequests.slice(start, start + REQUESTS_PER_PAGE);
    }, [filteredRequests, currentPage]);

    const rangeStart = filteredRequests.length === 0 ? 0 : (currentPage - 1) * REQUESTS_PER_PAGE + 1;
    const rangeEnd = Math.min(currentPage * REQUESTS_PER_PAGE, filteredRequests.length);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter, categoryFilter, requests]);

    const goToPage = (page) => {
        setCurrentPage(Math.min(Math.max(1, page), totalPages));
    };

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
                        {categoryOptions.map((category) => (
                            <option key={category} value={category.toLowerCase()}>
                                {category}
                            </option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <div className="requests-empty-state">
                        <p>Talepleriniz yükleniyor...</p>
                    </div>
                ) : error ? (
                    <div className="requests-empty-state">
                        <p>{error}</p>
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="requests-empty-state">
                        <p>
                            {activeFilter === 'Tümü' && categoryFilter === 'all'
                                ? 'Henüz bir talep oluşturmadınız.'
                                : 'Seçilen filtreye uygun talep bulunamadı.'}
                        </p>
                    </div>
                ) : (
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
                                {paginatedRequests.map((req) => (
                                    <tr key={req.id}>
                                        <td>
                                            <span className={`request-status-pill ${req.statusVariant}`}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="request-no">#{req.requestNo}</td>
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
                )}

                {!loading && !error && filteredRequests.length > 0 && (
                    <div className="requests-pagination">
                        <span>
                            {rangeStart}–{rangeEnd} / {filteredRequests.length} kayıt
                            {totalPages > 1 && ` · Sayfa ${currentPage} / ${totalPages}`}
                        </span>
                        {totalPages > 1 && (
                            <div className="pagination-btns">
                                <button
                                    type="button"
                                    className="page-btn"
                                    aria-label="Önceki"
                                    onClick={() => goToPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                >
                                    ‹
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        className={`page-btn${page === currentPage ? ' active' : ''}`}
                                        onClick={() => goToPage(page)}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    className="page-btn"
                                    aria-label="Sonraki"
                                    onClick={() => goToPage(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                >
                                    ›
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
