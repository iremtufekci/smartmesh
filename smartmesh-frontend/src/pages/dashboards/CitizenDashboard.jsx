import { useNavigate } from 'react-router-dom';
import './CitizenDashboard.css';

export default function CitizenDashboard() {
    const navigate = useNavigate();

    return (
        <div className="citizen-container">
            <h1>Vatandaş Ana Sayfası</h1>
            <p>Şehir içi altyapı arıza bildirimi yapıp taleplerinizi takip edebileceğiniz ana sayfa.</p>
            <button className="logout-btn" onClick={() => navigate('/login')}>Çıkış Yap</button>
        </div>
    );
}