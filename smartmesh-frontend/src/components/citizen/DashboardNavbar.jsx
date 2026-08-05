import { usePortalIdentity } from '../../context/PortalIdentityContext';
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
    const { logoSrc, appTitle } = usePortalIdentity();

    return (
        <header className="dashboard-navbar">
            <div className="nav-left">
                <button type="button" className="logo-btn" onClick={() => onNavigate?.(navItems[0]?.id)}>
                    <img
                        src={logoSrc}
                        alt={appTitle}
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
