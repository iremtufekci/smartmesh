import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import SuperAdminDashboard from './pages/dashboards/SuperAdminDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import PersonnelDashboard from './pages/dashboards/PersonnelDashboard';
import CitizenDashboard from './pages/dashboards/CitizenDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Uygulama ilk açıldığında direkt Login sayfasına yönlendirir */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Kimlik Doğrulama Rotaları */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Rollere Özel Ana Sayfa (Dashboard) Rotaları */}
        <Route path="/superadmin-dashboard" element={<SuperAdminDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/personnel-dashboard" element={<PersonnelDashboard />} />
        <Route path="/citizen-dashboard" element={<CitizenDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;