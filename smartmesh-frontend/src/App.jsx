import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PortalIdentityProvider } from './context/PortalIdentityContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import RegisterPersonnel from './pages/auth/RegisterPersonnel';
import SuperAdminDashboard from './pages/dashboards/SuperAdminDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import PersonnelDashboard from './pages/dashboards/PersonnelDashboard';
import CitizenDashboard from './pages/dashboards/CitizenDashboard';
import './App.css';

function App() {
  return (
    <PortalIdentityProvider>
      <Router>
        <Routes>
        {/* Uygulama ilk açıldığında direkt Login sayfasına yönlendirir */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Kimlik Doğrulama Rotaları */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/personnel" element={<RegisterPersonnel />} />
        
        {/* Rollere Özel Ana Sayfa (Dashboard) Rotaları */}
        <Route path="/superadmin-dashboard" element={<SuperAdminDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/personnel-dashboard" element={<PersonnelDashboard />} />
        <Route path="/citizen-dashboard" element={<CitizenDashboard />} />
      </Routes>
    </Router>
    </PortalIdentityProvider>
  );
}

export default App;