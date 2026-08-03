import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import SuperAdminDashboardHome from './SuperAdminDashboardHome';
import SuperAdminAdmins from './SuperAdminAdmins';
import SuperAdminSystem from './SuperAdminSystem';
import SuperAdminLogs from './SuperAdminLogs';
import SuperAdminSettings from './SuperAdminSettings';
import './SuperAdminDashboard.css';

export const SUPERADMIN_NAV = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'admins', label: 'Yöneticiler' },
    { id: 'system', label: 'Sistem' },
    { id: 'logs', label: 'Loglar' },
    { id: 'settings', label: 'Ayarlar' },
];

export default function SuperAdminDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('dashboard');
    const [userName] = useState(() => localStorage.getItem('userName') || 'Süper Admin');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    return (
        <div className="superadmin-dashboard">
            <DashboardNavbar
                currentView={currentView}
                onNavigate={setCurrentView}
                userName={userName}
                userRole="Super Admin"
                navItems={SUPERADMIN_NAV}
                largeLogo
            />

            <main className="superadmin-content">
                {currentView === 'dashboard' && <SuperAdminDashboardHome />}
                {currentView === 'admins' && <SuperAdminAdmins />}
                {currentView === 'system' && <SuperAdminSystem />}
                {currentView === 'logs' && <SuperAdminLogs />}
                {currentView === 'settings' && <SuperAdminSettings />}
            </main>

            <DashboardFooter version="VER: 4.8.2-PROD" />
        </div>
    );
}
