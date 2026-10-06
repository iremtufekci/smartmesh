import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import API from '../../services/api';
import AdminDashboardHome from './AdminDashboardHome';
import AdminReports from './AdminReports';
import AdminPersonnel from './AdminPersonnel';
import AdminSettings from './AdminSettings';
import './AdminDashboard.css';

export const ADMIN_NAV = [
    { id: 'dashboard', label: 'Anasayfa' },
    { id: 'reports', label: 'Raporlar' },
    { id: 'personnel', label: 'Personel' },
    { id: 'settings', label: 'Ayarlar' },
];

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('dashboard');
    const [openedReportId, setOpenedReportId] = useState(null);
    const [userName, setUserName] = useState(() => localStorage.getItem('userName') || 'Admin');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchProfile = async () => {
            try {
                const response = await API.get('/auth/me');
                const user = response.data?.user || response.data;
                if (user?.name) {
                    setUserName(user.name);
                    localStorage.setItem('userName', user.name);
                }
            } catch (err) {
                console.error('Admin profili yüklenemedi:', err);
            }
        };

        fetchProfile();
    }, [navigate]);

    return (
        <div className="admin-dashboard">
            <DashboardNavbar
                currentView={currentView}
                onNavigate={setCurrentView}
                userName={userName}
                userRole="Belediye Admin"
                navItems={ADMIN_NAV}
                largeLogo
            />

            <main className="admin-content">
                {currentView === 'dashboard' && (
                    <AdminDashboardHome
                        onOpenIssue={(issueId) => {
                            setOpenedReportId(issueId);
                            setCurrentView('reports');
                        }}
                    />
                )}
                {currentView === 'reports' && <AdminReports initialIssueId={openedReportId} />}
                {currentView === 'personnel' && <AdminPersonnel />}
                {currentView === 'settings' && (
                    <AdminSettings onProfileUpdate={setUserName} />
                )}
                {currentView !== 'dashboard' &&
                    currentView !== 'reports' &&
                    currentView !== 'personnel' &&
                    currentView !== 'settings' && (
                    <div className="admin-placeholder">
                        <h2>{ADMIN_NAV.find((item) => item.id === currentView)?.label}</h2>
                        <p>Bu bölüm yakında eklenecek.</p>
                    </div>
                )}
            </main>
            <DashboardFooter />
        </div>
    );
}
