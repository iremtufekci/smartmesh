import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

export default function AdminDashboard() {
    const navigate = useNavigate();

    return (
        <div className="admin-container">
            <h1>Admin Kontrol Paneli</h1>
            <p>Belediye birimlerinin ve saha personellerinin koordine edildiği ana sayfa.</p>
            <button className="logout-btn" onClick={() => navigate('/login')}>Çıkış Yap</button>
        </div>
    );
}