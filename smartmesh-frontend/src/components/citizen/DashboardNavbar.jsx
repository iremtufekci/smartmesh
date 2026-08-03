import logoImage from '../../assets/logo.png';
import './DashboardNavbar.css';

const DEFAULT_NAV_ITEMS = [
    { id: 'home', label: 'Anasayfa' },
    { id: 'report', label: 'Şikayet Bildirimi' },
    { id: 'tracking', label: 'Şikayet Takip' },
];

export default function DashboardNavbar({
    currentView,
    onNavigate,
    userName = 'Kullanıcı',
    userRole = 'Kayıtlı Vatandaş',
    navItems = DEFAULT_NAV_ITEMS,
    showPageNav = true,
    largeLogo = false,
}) {
    return (
        <header className="dashboard-navbar">
            <div className="nav-left">
                <button type="button" className="logo-btn" onClick={() => onNavigate?.(navItems[0]?.id)}>
                    <img
                        src={logoImage}
                        alt="SmartMesh"
                        className={`brand-logo ${largeLogo ? 'brand-logo--large' : ''}`}
                    />
                </button>

                {showPageNav && navItems.length > 0 && (
                    <nav className="nav-links" aria-label="Sayfa navigasyonu">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`nav-link ${currentView === item.id ? 'active' : ''}`}
                                onClick={() => onNavigate?.(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>
                )}
            </div>

            <div className="nav-right">
                <button type="button" className="notification-btn" aria-label="Bildirimler">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                </button>

                <div className="user-profile">
                    <div className="user-info">
                        <span className="user-name">{userName.toUpperCase()}</span>
                        <span className="user-role">{userRole.toUpperCase()}</span>
                    </div>
                    <div className="user-avatar" aria-hidden="true">
                        {userName.charAt(0).toUpperCase()}
                    </div>
                </div>
            </div>
        </header>
    );
}
