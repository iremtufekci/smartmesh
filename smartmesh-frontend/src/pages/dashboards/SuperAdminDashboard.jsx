import { useNavigate } from 'react-router-dom';
import './SuperAdminDashboard.css';

export default function SuperAdminDashboard() {
    const navigate = useNavigate();

    return (
        <div className="superadmin-container">
            <h1>Süper Admin Kontrol Paneli</h1>
            <p>Tüm sistemin, yöneticilerin ve altyapı ağının yönetildiği ana sayfa.</p>
            <button className="logout-btn" onClick={() => navigate('/login')}>Çıkış Yap</button>
        </div>
    );
}