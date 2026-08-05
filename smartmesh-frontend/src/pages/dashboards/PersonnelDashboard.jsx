import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import PersonnelDashboardHome from './PersonnelDashboardHome';
import PersonnelTasks from './PersonnelTasks';
import PersonnelTaskDetail from './PersonnelTaskDetail';
import PersonnelSettings from './PersonnelSettings';
import API from '../../services/api';
import './PersonnelDashboard.css';

export const PERSONNEL_NAV = [
    { id: 'dashboard', label: 'Anasayfa' },
    { id: 'tasks', label: 'Görevler' },
    { id: 'settings', label: 'Ayarlar' },
];

export default function PersonnelDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('dashboard');
    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const [userName] = useState(() => localStorage.getItem('userName') || 'Personel');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        const syncLocation = () => {
            if (!navigator.geolocation) return;

            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    try {
                        await API.patch('/users/me/location', {
                            latitude: pos.coords.latitude,
                            longitude: pos.coords.longitude,
                        });
                    } catch (err) {
                        console.warn('Personel konumu güncellenemedi:', err);
                    }
                },
                () => {},
                { enableHighAccuracy: true, maximumAge: 60000 }
            );
        };

        syncLocation();
        const interval = setInterval(syncLocation, 60000);
        return () => clearInterval(interval);
    }, []);

    const handleNavigate = (view) => {
        setCurrentView(view);
        if (view !== 'tasks') {
            setSelectedTaskId(null);
        }
    };

    return (
        <div className="personnel-dashboard">
            <DashboardNavbar
                currentView={currentView}
                onNavigate={handleNavigate}
                userName={userName}
                userRole="Saha Personeli"
                navItems={PERSONNEL_NAV}
                largeLogo
            />

            <main className="personnel-content">
                {currentView === 'dashboard' && <PersonnelDashboardHome userName={userName} />}
                {currentView === 'tasks' && !selectedTaskId && (
                    <PersonnelTasks onInspect={setSelectedTaskId} />
                )}
                {currentView === 'tasks' && selectedTaskId && (
                    <PersonnelTaskDetail
                        issueId={selectedTaskId}
                        onBack={() => setSelectedTaskId(null)}
                    />
                )}
                {currentView === 'settings' && <PersonnelSettings userName={userName} />}
            </main>

            <DashboardFooter />
        </div>
    );
}
