import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import AdminDashboardHome from './AdminDashboardHome';
import AdminReports from './AdminReports';
import AdminMap from './AdminMap';
import AdminPersonnel from './AdminPersonnel';
import AdminSettings from './AdminSettings';
import './AdminDashboard.css';

export const ADMIN_NAV = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'map', label: 'Map' },
    { id: 'reports', label: 'Reports' },
    { id: 'personnel', label: 'Personnel' },
    { id: 'settings', label: 'Settings' },
];

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('dashboard');
    const [userName] = useState(() => localStorage.getItem('userName') || 'Ahmet Yılmaz');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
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

            <main className={`admin-content ${currentView === 'map' ? 'admin-content--map' : ''}`}>
                {currentView === 'dashboard' && <AdminDashboardHome />}
                {currentView === 'reports' && <AdminReports />}
                {currentView === 'map' && <AdminMap />}
                {currentView === 'personnel' && <AdminPersonnel />}
                {currentView === 'settings' && <AdminSettings />}
                {currentView !== 'dashboard' &&
                    currentView !== 'reports' &&
                    currentView !== 'map' &&
                    currentView !== 'personnel' &&
                    currentView !== 'settings' && (
                    <div className="admin-placeholder">
                        <h2>{ADMIN_NAV.find((item) => item.id === currentView)?.label}</h2>
                        <p>Bu bölüm yakında eklenecek.</p>
                    </div>
                )}
            </main>

            {currentView !== 'map' && <DashboardFooter version="VER: 4.8.2-PROD" />}
        </div>
    );
}
