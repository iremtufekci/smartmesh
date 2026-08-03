import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardNavbar from '../../components/citizen/DashboardNavbar';
import DashboardFooter from '../../components/citizen/DashboardFooter';
import PersonnelDashboardHome from './PersonnelDashboardHome';
import PersonnelTasks from './PersonnelTasks';
import PersonnelMap from './PersonnelMap';
import PersonnelSettings from './PersonnelSettings';
import './PersonnelDashboard.css';

export const PERSONNEL_NAV = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'map', label: 'Map' },
    { id: 'settings', label: 'Settings' },
];

export default function PersonnelDashboard() {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('dashboard');
    const [userName] = useState(() => localStorage.getItem('userName') || 'Sarah');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
        }
    }, [navigate]);

    return (
        <div className="personnel-dashboard">
            <DashboardNavbar
                currentView={currentView}
                onNavigate={setCurrentView}
                userName={userName}
                userRole="Field Staff"
                navItems={PERSONNEL_NAV}
                largeLogo
            />

            <main className={`personnel-content ${currentView === 'map' ? 'personnel-content--map' : ''}`}>
                {currentView === 'dashboard' && <PersonnelDashboardHome userName={userName} />}
                {currentView === 'tasks' && <PersonnelTasks />}
                {currentView === 'map' && <PersonnelMap />}
                {currentView === 'settings' && <PersonnelSettings userName={userName} />}
            </main>

            {currentView !== 'dashboard' && currentView !== 'map' && currentView !== 'settings' && (
                <DashboardFooter version="FIELD-OPS V4.2" />
            )}
        </div>
    );
}
