import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { getUploadUrl } from '../../utils/media';
import { resolveIssueCategoryName } from '../../utils/issueCategory';
import { usePortalIdentity } from '../../context/PortalIdentityContext';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import IssueCard from '../../components/citizen/IssueCard';
import CitizenIssueMap from '../../components/citizen/CitizenIssueMap';
import CitizenReportDetail from '../dashboards/CitizenReportDetail';
import './PublicIssues.css';

const ISSUES_PER_PAGE = 10;
const SAMSUN_BOUNDS = { minLat: 40.868, maxLat: 41.583, minLng: 34.805, maxLng: 37.248 };

const STATUS_MAP = {
    pending: { label: 'İncelemede', variant: 'orange' },
    assigned: { label: 'Programlandı', variant: 'gray' },
    in_progress: { label: 'Ekip yolda', variant: 'blue' },
    resolved: { label: 'Tamamlandı', variant: 'green' },
};

const inSamsun = (issue) => {
    const coords = issue?.location?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
        const lng = Number(coords[0]);
        const lat = Number(coords[1]);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
            return (
                lat >= SAMSUN_BOUNDS.minLat &&
                lat <= SAMSUN_BOUNDS.maxLat &&
                lng >= SAMSUN_BOUNDS.minLng &&
                lng <= SAMSUN_BOUNDS.maxLng
            );
        }
    }
    return (issue?.adressText || '').toLocaleLowerCase('tr-TR').includes('samsun');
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
        image: getUploadUrl(issue.photoUrl || issue.imageUrl),
    };
};

export default function PublicIssues() {
    const navigate = useNavigate();
    const { logoSrc, appTitle } = usePortalIdentity();
    const [addressQuery, setAddressQuery] = useState('');
    const [issues, setIssues] = useState([]);
    const [issuesLoading, setIssuesLoading] = useState(true);
    const [issuesError, setIssuesError] = useState('');
    const [issuePage, setIssuePage] = useState(1);
    const [selectedIssueId, setSelectedIssueId] = useState(null);

    useEffect(() => {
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
    }, [addressQuery]);

    useEffect(() => {
        setIssuePage(1);
    }, [addressQuery, issues]);

    const visibleIssues = useMemo(
        () => issues.filter((issue) => issue.status !== 'resolved' && inSamsun(issue)),
        [issues],
    );

    const crewCount = useMemo(
        () => visibleIssues.filter((issue) => issue.status === 'in_progress').length,
        [visibleIssues],
    );
    const waitingCount = visibleIssues.length - crewCount;
    const cards = useMemo(() => visibleIssues.map(mapIssueToCard), [visibleIssues]);
    const totalPages = Math.max(1, Math.ceil(cards.length / ISSUES_PER_PAGE));
    const pageCards = useMemo(() => {
        const start = (issuePage - 1) * ISSUES_PER_PAGE;
        return cards.slice(start, start + ISSUES_PER_PAGE);
    }, [cards, issuePage]);
    const rangeStart = cards.length === 0 ? 0 : (issuePage - 1) * ISSUES_PER_PAGE + 1;
    const rangeEnd = Math.min(issuePage * ISSUES_PER_PAGE, cards.length);

    const openIssue = (issueId) => {
        setSelectedIssueId(issueId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="public-home">
            <header className="public-topbar">
                <button type="button" className="public-brand" onClick={() => setSelectedIssueId(null)}>
                    <img src={logoSrc} alt={appTitle} />
                </button>
                <div className="public-auth-actions">
                    <button type="button" className="public-login-btn" onClick={() => navigate('/login')}>
                        Giriş Yap
                    </button>
                    <button type="button" className="public-register-btn" onClick={() => navigate('/register')}>
                        Kayıt Ol
                    </button>
                </div>
            </header>

            <main className="public-main">
                {selectedIssueId ? (
                    <CitizenReportDetail issueId={selectedIssueId} onBack={() => setSelectedIssueId(null)} />
                ) : (
                    <>
                        <section className="public-about" aria-label="Uygulama hakkında">
                            <img className="public-about-logo" src={logoSrc} alt="" />
                            <div className="public-about-copy">
                                <p className="public-kicker">Belediye platformu</p>
                                <h1>Şehrin altyapı bildirimleri tek yerde</h1>
                                <p className="public-lead">
                                    SmartMesh, Samsun’daki açık altyapı sorunlarını haritada toplayan belediye
                                    platformudur. Kayıt olmadan bildirimleri görebilir, adresle arayabilir ve
                                    bir kaydın durumuna bakabilirsiniz. Yeni bildirim oluşturmak için giriş yapın
                                    veya kayıt olun.
                                </p>
                            </div>
                            <div className="public-metrics" aria-label="Açık sorun özeti">
                                <article>
                                    <strong>{issuesLoading ? '—' : visibleIssues.length}</strong>
                                    <span>Aktif sorun</span>
                                </article>
                                <article>
                                    <strong>{issuesLoading ? '—' : waitingCount}</strong>
                                    <span>İncelemede</span>
                                </article>
                                <article>
                                    <strong>{issuesLoading ? '—' : crewCount}</strong>
                                    <span>Sahada ekip</span>
                                </article>
                            </div>
                        </section>

                        <div className="public-legend-row">
                            <ul className="public-legend">
                                <li><i className="swatch swatch-light" /> Az sorun</li>
                                <li><i className="swatch swatch-mid" /> Birkaç sorun</li>
                                <li><i className="swatch swatch-dark" /> Yoğun bölge</li>
                                <li><i className="swatch swatch-crew" /> Çalışan personel</li>
                            </ul>
                            <p>Bölgeye basınca harita yakınlaşır, kırmızı noktaya basınca o kaydın detayı açılır.</p>
                        </div>

                        <CitizenIssueMap issues={visibleIssues} onSelect={openIssue} />

                        <section className="public-list" aria-labelledby="public-issues-title">
                            <div className="public-list-head">
                                <div>
                                    <h2 id="public-issues-title">Bölgedeki kayıtlar</h2>
                                    <p>Mahalle, sokak veya adres yazın.</p>
                                </div>
                                <label className="public-search">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                        <circle cx="11" cy="11" r="7" />
                                        <path d="M20 20l-3.5-3.5" />
                                    </svg>
                                    <input
                                        type="search"
                                        value={addressQuery}
                                        onChange={(e) => setAddressQuery(e.target.value)}
                                        placeholder="Adres, mahalle veya sokak ara"
                                        aria-label="Adrese göre sorun ara"
                                    />
                                    {addressQuery && (
                                        <button type="button" onClick={() => setAddressQuery('')} aria-label="Aramayı temizle">
                                            ×
                                        </button>
                                    )}
                                </label>
                            </div>

                            {issuesLoading ? (
                                <div className="public-empty">Sorunlar yükleniyor...</div>
                            ) : issuesError ? (
                                <div className="public-empty">{issuesError}</div>
                            ) : cards.length === 0 ? (
                                <div className="public-empty">
                                    {addressQuery.trim()
                                        ? `"${addressQuery}" için açık sorun bulunamadı.`
                                        : 'Henüz açık altyapı sorunu yok.'}
                                </div>
                            ) : (
                                <>
                                    <div className="public-grid">
                                        {pageCards.map((card) => (
                                            <IssueCard key={card.id} {...card} onClick={() => openIssue(card.id)} />
                                        ))}
                                    </div>
                                    <div className="public-list-foot">
                                        <p>{rangeStart}–{rangeEnd} / {cards.length} sorun</p>
                                        {cards.length > ISSUES_PER_PAGE && (
                                            <div className="public-pager">
                                                <button type="button" onClick={() => setIssuePage((page) => Math.max(1, page - 1))} disabled={issuePage === 1}>
                                                    Önceki
                                                </button>
                                                <span>{issuePage} / {totalPages}</span>
                                                <button type="button" onClick={() => setIssuePage((page) => Math.min(totalPages, page + 1))} disabled={issuePage === totalPages}>
                                                    Sonraki
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </section>
                    </>
                )}
            </main>
            <DashboardFooter />
        </div>
    );
}
