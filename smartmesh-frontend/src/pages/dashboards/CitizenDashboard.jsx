import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import StatCard from '../../components/citizen/StatCard';
import IssueCard from '../../components/citizen/IssueCard';
import CitizenReportForm from './CitizenReportForm';
import CitizenReportDetail from './CitizenReportDetail';
import CitizenRequests from './CitizenRequests';
import './CitizenDashboard.css';


const CITIZEN_NAV = [
    { id: 'home', label: 'Panel' },
    { id: 'requests', label: 'Taleplerim' },
    { id: 'report', label: 'Şikayet Bildirimi' },
    { id: 'tracking', label: 'Şikayet Takip' },
];

const ISSUE_CARDS = [
    {
        id: 1,
        category: 'electric',
        categoryLabel: 'ELEKTRİK',
        dotColor: 'red',
        code: 'SM-2847-ELK',
        title: 'Sokak Aydınlatma Arızası',
        location: 'Cumhuriyet Mah. 4. Sokak, No: 12',
        status: '🔍 İNCELEMEDE',
        statusVariant: 'orange',
        time: '2 saat önce',
        image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?q=80&w=600&auto=format&fit=crop',
    },
    {
        id: 2,
        category: 'water',
        categoryLabel: 'SU & KANALİZASYON',
        dotColor: 'blue',
        code: 'SM-9122-WTR',
        title: 'Ana Boru Patlağı',
        location: 'Atatürk Bulvarı, Kavşak Mevkii',
        status: '👷 EKİP YOLDA',
        statusVariant: 'blue',
        time: '45 dakika önce',
        image: 'https://images.unsplash.com/photo-1541888946425-d0fbb18f86f6?q=80&w=600&auto=format&fit=crop',
    },
    {
        id: 3,
        category: 'road',
        categoryLabel: 'YOL & KALDIRIM',
        dotColor: 'gray',
        code: 'SM-3041-ASP',
        title: 'Çukur ve Yol Bozulması',
        location: 'Barış Mah. Özgürlük Cad.',
        status: '⚙️ PROGRAMLANDI',
        statusVariant: 'gray',
        time: '5 saat önce',
        image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?q=80&w=600&auto=format&fit=crop',
    },
    {
        id: 4,
        category: 'cleaning',
        categoryLabel: 'TEMİZLİK',
        dotColor: 'green',
        code: 'SM-5567-WST',
        title: 'Çöp Konteynerı Tahliyesi',
        location: 'Lale Sokak, Park Karşısı',
        status: '✔ TAMAMLANDI',
        statusVariant: 'green',
        time: '1 gün önce',
        image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=600&auto=format&fit=crop',
    },
    {
        id: 5,
        category: 'park',
        categoryLabel: 'PARK & BAHÇE',
        dotColor: 'blue',
        code: 'SM-1044-PRK',
        title: 'Oyun Parkı Tamiri',
        location: 'Güleryüz Çocuk Parkı',
        status: '👁️ BİLGİ BEKLENİYOR',
        statusVariant: 'gray-light',
        time: '3 gün önce',
        image: 'https://images.unsplash.com/photo-1584467735871-8e853e5e4d3d?q=80&w=600&auto=format&fit=crop',
    },
];

export default function CitizenDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('home');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [addressQuery, setAddressQuery] = useState('');

    const [userName] = useState(() => localStorage.getItem('userName') || 'Kullanıcı');
    const [userRole] = useState(() => {
        const role = localStorage.getItem('role');
        return role === 'citizen' ? 'Kayıtlı Vatandaş' : (role || 'Vatandaş');
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    const handleSubmitReport = (e) => {
        e.preventDefault();
        setSuccessMessage('Bildiriminiz SmartMesh ağına başarıyla iletildi!');
        setTimeout(() => {
            setSuccessMessage('');
            setCurrentView('requests');
        }, 1500);
    };

    const handleNavigate = (view) => {
        setCurrentView(view);
    };

    const filteredIssueCards = useMemo(() => {
        const query = addressQuery.trim().toLocaleLowerCase('tr-TR');
        if (!query) {
            return ISSUE_CARDS;
        }
        return ISSUE_CARDS.filter((card) =>
            card.location.toLocaleLowerCase('tr-TR').includes(query)
        );
    }, [addressQuery]);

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
                                <span className="btn-plus">+</span> YENİ RAPOR OLUŞTUR
                            </button>
                        </div>

                        <div className="stats-grid">
                            <StatCard label="TOPLAM RAPOR" value="1.284" variant="default" />
                            <StatCard label="ACİL MÜDAHALE" value="12" variant="alert" />
                            <StatCard label="DEVAM EDEN" value="452" variant="progress" />
                            <StatCard label="TAMAMLANAN" value="820" variant="completed" />
                        </div>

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

                            {filteredIssueCards.length === 0 ? (
                                <div className="issues-empty-state">
                                    <p>
                                        <strong>&quot;{addressQuery}&quot;</strong> adresine uygun sorun bulunamadı.
                                    </p>
                                    <button type="button" onClick={() => setAddressQuery('')}>
                                        Aramayı temizle
                                    </button>
                                </div>
                            ) : (
                                <div className="cards-grid">
                                    {filteredIssueCards.map((card) => (
                                        <IssueCard
                                            key={card.id}
                                            {...card}
                                            onClick={() => setCurrentView('tracking')}
                                        />
                                    ))}
                                    <IssueCard isQuickReport onClick={() => setCurrentView('report')} />
                                </div>
                            )}
                        </section>

                        <div className="promo-banner">
                            <div>
                                <h2>SmartMesh Mobil Uygulaması</h2>
                                <p>
                                    Saha raporlarını anlık olarak takip etmek ve bildirim almak için
                                    uygulamamızı indirin.
                                </p>
                            </div>
                            <div className="store-buttons">
                                <button type="button" className="store-btn">APP STORE</button>
                                <button type="button" className="store-btn">GOOGLE PLAY</button>
                            </div>
                        </div>
                    </>
                )}

                {currentView === 'report' && (
                    <CitizenReportForm
                        category={category}
                        setCategory={setCategory}
                        description={description}
                        setDescription={setDescription}
                        handleSubmitReport={handleSubmitReport}
                        successMessage={successMessage}
                    />
                )}

                {currentView === 'requests' && (
                    <CitizenRequests
                        onCreateRequest={() => setCurrentView('report')}
                        onViewDetail={() => setCurrentView('tracking')}
                    />
                )}

                {currentView === 'tracking' && (
                    <CitizenReportDetail onBack={() => setCurrentView('requests')} />
                )}
            </main>

            <DashboardFooter />
        </div>
    );
}
