import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { getUploadUrl } from '../../utils/media';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import StatCard from '../../components/citizen/StatCard';
import IssueCard from '../../components/citizen/IssueCard';
import CitizenIssueMap from '../../components/citizen/CitizenIssueMap';
import CitizenReportForm from './CitizenReportForm';
import CitizenReportDetail from './CitizenReportDetail';
import CitizenReportTracking from './CitizenReportTracking';
import CitizenRequests from './CitizenRequests';
import CitizenSettings from './CitizenSettings';
import './CitizenDashboard.css';


const CITIZEN_NAV = [
    { id: 'home', label: 'Anasayfa' },
    { id: 'requests', label: 'Taleplerim' },
    { id: 'report', label: 'Şikayet Bildirimi' },
    { id: 'tracking', label: 'Şikayet Takip' },
    { id: 'settings', label: 'Ayarlar' },
];

const ISSUES_PER_PAGE = 10;

const STATUS_MAP = {
    pending: { label: '🔍 İNCELEMEDE', variant: 'orange' },
    assigned: { label: '⚙️ PROGRAMLANDI', variant: 'gray' },
    in_progress: { label: '👷 EKİP YOLDA', variant: 'blue' },
    resolved: { label: '✔ TAMAMLANDI', variant: 'green' },
};

const getCategoryStyle = (categoryName = '') => {
    const name = categoryName.toLowerCase();
    if (name.includes('elektr')) return { category: 'electric', dotColor: 'red' };
    if (name.includes('su')) return { category: 'water', dotColor: 'blue' };
    if (name.includes('yol')) return { category: 'road', dotColor: 'gray' };
    if (name.includes('temiz')) return { category: 'cleaning', dotColor: 'green' };
    if (name.includes('park')) return { category: 'park', dotColor: 'blue' };
    return { category: 'road', dotColor: 'gray' };
};

const formatTimeAgo = (dateString) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dakika önce`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} saat önce`;
    const days = Math.floor(hours / 24);
    return `${days} gün önce`;
};

const mapIssueToCard = (issue) => {
    const statusInfo = STATUS_MAP[issue.status] || STATUS_MAP.pending;
    const categoryName = resolveIssueCategoryName(issue);
    const catStyle = getCategoryStyle(categoryName);
    const image = getUploadUrl(issue.photoUrl || issue.imageUrl);

    return {
        id: issue.id,
        ...catStyle,
        categoryLabel: categoryName.toUpperCase(),
        code: `SM-${issue.id}`,
        title: issue.title,
        location: issue.adressText,
        status: statusInfo.label,
        statusVariant: statusInfo.variant,
        time: formatTimeAgo(issue.createdAt),
        image,
    };
};

export default function CitizenDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('home');
    const [addressQuery, setAddressQuery] = useState('');
    const [stats, setStats] = useState({ total: 0, urgent: 0, ongoing: 0, completed: 0 });
    const [statsLoading, setStatsLoading] = useState(true);
    const [issues, setIssues] = useState([]);
    const [issuesLoading, setIssuesLoading] = useState(true);
    const [issuesError, setIssuesError] = useState('');
    const [issuePage, setIssuePage] = useState(1);
    const [selectedTrackingIssueId, setSelectedTrackingIssueId] = useState(null);
    const [reportFormKey, setReportFormKey] = useState(0);

    const [userName, setUserName] = useState(() => localStorage.getItem('userName') || 'Kullanıcı');
    const [userRole] = useState(() => {
        const role = localStorage.getItem('role');
        return role === 'citizen' ? 'Kayıtlı Vatandaş' : (role || 'Vatandaş');
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchStats = async () => {
            setStatsLoading(true);
            try {
                const response = await API.get('/issues/my/stats');
                setStats(response.data);
            } catch (error) {
                console.error('İstatistikler yüklenemedi:', error);
            } finally {
                setStatsLoading(false);
            }
        };

        fetchStats();
    }, [navigate]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token || currentView !== 'home') return undefined;

        let stopped = false;

        const loadIssues = async (silent) => {
            if (!silent) {
                setIssuesLoading(true);
                setIssuesError('');
            }

            try {
                const search = addressQuery.trim();
                const params = search ? { search } : {};
                const response = await API.get('/issues', { params });
                if (!stopped) setIssues(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error('Sorunlar yüklenemedi:', error);
                if (!stopped && !silent) {
                    setIssuesError('Sorunlar yüklenirken bir hata oluştu.');
                    setIssues([]);
                }
            } finally {
                if (!stopped && !silent) setIssuesLoading(false);
            }
        };

        const debounce = setTimeout(() => loadIssues(false), 200);
        const poll = setInterval(() => loadIssues(true), 12000);

        return () => {
            stopped = true;
            clearTimeout(debounce);
            clearInterval(poll);
        };
    }, [addressQuery, currentView]);

    useEffect(() => {
        setIssuePage(1);
    }, [addressQuery, issues]);

    const handleNavigate = (view) => {
        if (view !== 'tracking') {
            setSelectedTrackingIssueId(null);
        }
        setCurrentView(view);
    };

    const filteredIssueCards = useMemo(
        () => issues.map(mapIssueToCard),
        [issues]
    );

    const totalIssuePages = Math.max(1, Math.ceil(filteredIssueCards.length / ISSUES_PER_PAGE));

    const paginatedIssueCards = useMemo(() => {
        const start = (issuePage - 1) * ISSUES_PER_PAGE;
        return filteredIssueCards.slice(start, start + ISSUES_PER_PAGE);
    }, [filteredIssueCards, issuePage]);

    const issueRangeStart = filteredIssueCards.length === 0 ? 0 : (issuePage - 1) * ISSUES_PER_PAGE + 1;
    const issueRangeEnd = Math.min(issuePage * ISSUES_PER_PAGE, filteredIssueCards.length);

    const goToIssuePage = (page) => {
        setIssuePage(Math.min(Math.max(1, page), totalIssuePages));
    };

    return (
        <div className="citizen-dashboard">
            <DashboardNavbar
                currentView={currentView}
                onNavigate={handleNavigate}
                userName={userName}
                userRole={userRole}
                navItems={CITIZEN_NAV}
                largeLogo
            />

            <main className="dashboard-main">
                {currentView === 'home' && (
                    <>
                        <div className="hero-section">
                            <div>
                                <h1>Vatandaş Ana Akışı</h1>
                                <p>
                                    Bölgenizdeki altyapı sorunlarını takip edin veya yeni bir bildirim
                                    oluşturarak şehrinizin gelişimine katkıda bulunun.
                                </p>
                            </div>
                            <button type="button" className="primary-btn" onClick={() => setCurrentView('report')}>
                                <span className="btn-plus">+</span> YENİ TALEP OLUŞTUR
                            </button>
                        </div>

                        <div className="stats-grid">
                            <StatCard label="TOPLAM RAPOR" value={statsLoading ? '...' : stats.total} variant="default" />
                            <StatCard label="ACİL MÜDAHALE" value={statsLoading ? '...' : stats.urgent} variant="alert" />
                            <StatCard label="DEVAM EDEN" value={statsLoading ? '...' : stats.ongoing} variant="progress" />
                            <StatCard label="TAMAMLANAN" value={statsLoading ? '...' : stats.completed} variant="completed" />
                        </div>

                        <CitizenIssueMap
                            issues={issues}
                            onSelect={(issueId) => {
                                setSelectedTrackingIssueId(issueId);
                                setCurrentView('tracking');
                            }}
                        />

                        <section className="issues-section" aria-labelledby="issues-section-title">
                            <div className="issues-section-header">
                                <div className="issues-section-heading">
                                    <h2 id="issues-section-title">Bölgenizdeki Altyapı Sorunları</h2>
                                    <p>Elektrik, su, kanalizasyon ve diğer kategorilerdeki bildirimleri adres bazında arayın.</p>
                                </div>
                                <div className="address-search-box">
                                    <svg className="address-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                        <circle cx="12" cy="10" r="3" />
                                    </svg>
                                    <input
                                        type="search"
                                        value={addressQuery}
                                        onChange={(e) => setAddressQuery(e.target.value)}
                                        placeholder="Adres, mahalle veya sokak ara..."
                                        aria-label="Adrese göre sorun ara"
                                    />
                                    {addressQuery && (
                                        <button
                                            type="button"
                                            className="address-search-clear"
                                            onClick={() => setAddressQuery('')}
                                            aria-label="Aramayı temizle"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            </div>

                            {issuesLoading ? (
                                <div className="issues-empty-state">
                                    <p>Sorunlar yükleniyor...</p>
                                </div>
                            ) : issuesError ? (
                                <div className="issues-empty-state">
                                    <p>{issuesError}</p>
                                </div>
                            ) : filteredIssueCards.length === 0 ? (
                                <div className="issues-empty-state">
                                    <p>
                                        {addressQuery.trim() ? (
                                            <>
                                                <strong>&quot;{addressQuery}&quot;</strong> adresine uygun sorun bulunamadı.
                                            </>
                                        ) : (
                                            'Henüz kayıtlı altyapı sorunu bulunmuyor.'
                                        )}
                                    </p>
                                    {addressQuery.trim() && (
                                        <button type="button" onClick={() => setAddressQuery('')}>
                                            Aramayı temizle
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <div className="cards-grid">
                                    {paginatedIssueCards.map((card) => (
                                        <IssueCard
                                            key={card.id}
                                            {...card}
                                            onClick={() => {
                                                setSelectedTrackingIssueId(card.id);
                                                setCurrentView('tracking');
                                            }}
                                        />
                                    ))}
                                    </div>

                                    {filteredIssueCards.length > ISSUES_PER_PAGE && (
                                        <div className="issues-pagination">
                                            <button
                                                type="button"
                                                className="issues-page-btn"
                                                onClick={() => goToIssuePage(issuePage - 1)}
                                                disabled={issuePage === 1}
                                            >
                                                ← Önceki
                                            </button>

                                            <div className="issues-page-numbers">
                                                {Array.from({ length: totalIssuePages }, (_, i) => i + 1).map((page) => (
                                                    <button
                                                        key={page}
                                                        type="button"
                                                        className={`issues-page-num${page === issuePage ? ' active' : ''}`}
                                                        onClick={() => goToIssuePage(page)}
                                                        aria-current={page === issuePage ? 'page' : undefined}
                                                    >
                                                        {page}
                                                    </button>
                                                ))}
                                            </div>

                                            <button
                                                type="button"
                                                className="issues-page-btn"
                                                onClick={() => goToIssuePage(issuePage + 1)}
                                                disabled={issuePage === totalIssuePages}
                                            >
                                                Sonraki →
                                            </button>
                                        </div>
                                    )}

                                    {filteredIssueCards.length > 0 && (
                                        <p className="issues-page-info">
                                            {issueRangeStart}–{issueRangeEnd} / {filteredIssueCards.length} sorun gösteriliyor
                                            {totalIssuePages > 1 && ` · Sayfa ${issuePage} / ${totalIssuePages}`}
                                        </p>
                                    )}

                                    <div className="cards-grid cards-grid--quick">
                                        <IssueCard isQuickReport onClick={() => setCurrentView('report')} />
                                    </div>
                                </>
                            )}
                        </section>
                    </>
                )}

                {currentView === 'report' && (
                    <CitizenReportForm
                        key={reportFormKey}
                        onSuccess={() => {
                            setReportFormKey((key) => key + 1);
                            setCurrentView('requests');
                        }}
                    />
                )}

                {currentView === 'requests' && (
                    <CitizenRequests
                        onCreateRequest={() => setCurrentView('report')}
                        onViewDetail={(issue) => {
                            setSelectedTrackingIssueId(issue.id);
                            setCurrentView('tracking');
                        }}
                    />
                )}

                {currentView === 'tracking' && (
                    selectedTrackingIssueId ? (
                        <CitizenReportDetail
                            issueId={selectedTrackingIssueId}
                            onBack={() => setSelectedTrackingIssueId(null)}
                        />
                    ) : (
                        <CitizenReportTracking
                            onViewDetail={(issue) => setSelectedTrackingIssueId(issue.id)}
                        />
                    )
                )}

                {currentView === 'settings' && (
                    <CitizenSettings onProfileUpdate={setUserName} />
                )}
            </main>
            <DashboardFooter />
        </div>
    );
}
