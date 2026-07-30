import { useNavigate } from 'react-router-dom';
import './PersonnelDashboard.css';

export default function PersonnelDashboard() {
    const navigate = useNavigate();

    return (
        <div className="personnel-container">
            <h1>Saha Personeli Paneli</h1>
            <p>Sahanın durumunu gözlemleyip gelen arıza ve görevleri yönetebileceğiniz ana sayfa.</p>
            <button className="logout-btn" onClick={() => navigate('/login')}>Çıkış Yap</button>
        </div>
    );
}