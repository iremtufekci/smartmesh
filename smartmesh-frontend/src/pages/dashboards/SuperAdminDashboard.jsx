import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import SuperAdminDashboardHome from './SuperAdminDashboardHome';
import SuperAdminAdmins from './SuperAdminAdmins';
import SuperAdminAdminDetail from './SuperAdminAdminDetail';
import SuperAdminUsers from './SuperAdminUsers';
import SuperAdminUserDetail from './SuperAdminUserDetail';
import SuperAdminSystem from './SuperAdminSystem';
import SuperAdminLogs from './SuperAdminLogs';
import SuperAdminSettings from './SuperAdminSettings';
import './SuperAdminDashboard.css';
import './SuperAdminAdmins.css';

export const SUPERADMIN_NAV = [
    { id: 'dashboard', label: 'Anasayfa' },
    { id: 'admins', label: 'Kullanıcılar' },
    { id: 'system', label: 'Sistem' },
    { id: 'logs', label: 'Loglar' },
    { id: 'settings', label: 'Ayarlar' },
];

export default function SuperAdminDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('dashboard');
    const [managersTab, setManagersTab] = useState('admins');
    const [selectedAdminId, setSelectedAdminId] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [userName] = useState(() => localStorage.getItem('userName') || 'Süper Admin');

    const handleNavigate = (view) => {
        setCurrentView(view);
        if (view !== 'admins') {
            setSelectedAdminId(null);
            setSelectedUserId(null);
            setManagersTab('admins');
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    const showManagersHub =
        currentView === 'admins' && !selectedAdminId && !selectedUserId;

    return (
        <div className="superadmin-dashboard">
            <DashboardNavbar
                currentView={currentView}
                onNavigate={handleNavigate}
                userName={userName}
                userRole="Super Admin"
                navItems={SUPERADMIN_NAV}
                largeLogo
            />

            <main className="superadmin-content">
                {currentView === 'dashboard' && <SuperAdminDashboardHome />}

                {showManagersHub && (
                    <>
                        <div className="superadmin-managers-tabs superadmin-managers-tabs--hub">
                            <button
                                type="button"
                                className={`superadmin-managers-tab ${managersTab === 'admins' ? 'active' : ''}`}
                                onClick={() => setManagersTab('admins')}
                            >
                                Belediye Adminleri
                            </button>
                            <button
                                type="button"
                                className={`superadmin-managers-tab ${managersTab === 'users' ? 'active' : ''}`}
                                onClick={() => setManagersTab('users')}
                            >
                                Personel & Vatandaşlar
                            </button>
                        </div>
                        {managersTab === 'admins' && (
                            <SuperAdminAdmins onViewAdmin={setSelectedAdminId} />
                        )}
                        {managersTab === 'users' && (
                            <SuperAdminUsers onViewUser={setSelectedUserId} />
                        )}
                    </>
                )}

                {currentView === 'admins' && selectedAdminId && (
                    <SuperAdminAdminDetail
                        adminId={selectedAdminId}
                        onBack={() => setSelectedAdminId(null)}
                    />
                )}

                {currentView === 'admins' && selectedUserId && (
                    <SuperAdminUserDetail
                        userId={selectedUserId}
                        onBack={() => setSelectedUserId(null)}
                    />
                )}

                {currentView === 'system' && <SuperAdminSystem />}
                {currentView === 'logs' && <SuperAdminLogs />}
                {currentView === 'settings' && <SuperAdminSettings />}
            </main>

            <DashboardFooter />
        </div>
    );
}
