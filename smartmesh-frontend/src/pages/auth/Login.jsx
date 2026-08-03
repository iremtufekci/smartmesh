import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import './Login.css';

export default function Login() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await API.post('/auth/login', {
                email: formData.email,
                password: formData.password
            });

            setMessage('Giriş başarılı! Yönlendiriliyorsunuz...');
            localStorage.setItem('token', response.data.token);
            
            const userRole = response.data.user?.role || response.data.role || 'citizen';
            const userName = response.data.user?.name || 'Kullanıcı';
            
            localStorage.setItem('role', userRole);
            localStorage.setItem('userName', userName);

            setTimeout(() => {
                redirectByRole(userRole);
            }, 1000);

        } catch (error) {
            setMessage(error.response?.data?.error || error.response?.data?.hata || 'Giriş yapılırken bir hata oluştu.');
        }
    };

    // Test butonları için backend'deki /test-login/:role endpoint'ine istek atan fonksiyon
    const handleTestLogin = async (role) => {
        try {
            const response = await API.post(`/auth/test-login/${role}`);

            localStorage.setItem('token', response.data.token);
            localStorage.setItem('role', response.data.role);
            localStorage.setItem('userName', response.data.fullName);

            setMessage(`Test girişi başarılı (${role})! Yönlendiriliyor...`);

            setTimeout(() => {
                redirectByRole(role);
            }, 800);

        } catch (error) {
            alert(error.response?.data?.hata || 'Test giriş başarısız! Veritabanında bu rolde kullanıcı olduğundan emin olun.');
        }
    };

    // Ortak yönlendirme fonksiyonu (Backend ile birebir uyumlu)
    const redirectByRole = (role) => {
        if (role === 'super_admin') {
            navigate('/superadmin-dashboard');
        } else if (role === 'admin') {
            navigate('/admin-dashboard');
        } else if (role === 'worker') {
            navigate('/personnel-dashboard'); // Personel paneli rotan `/personnel-dashboard` ise bu kalabilir
        } else {
            navigate('/citizen-dashboard');
        }
    };

    return (
        <div className="login-container">
            {/* SOL TARAF: Kurumsal Lacivert Alan */}
            <div className="login-left">
                <div className="badge-version">V4.2.0-STABLE</div>
                <div className="left-content">
                    <h1>Milli Altyapı Ağı</h1>
                    <p>Şehrin dijital sinir sistemi. Vatandaşlar, personel ve yöneticiler için entegre altyapı yönetim platformu.</p>
                </div>
                
                <div className="system-status-box">
                    <div className="status-header">
                        <span>SİSTEM DURUMU</span>
                        <span>ID: #INF-9912</span>
                    </div>
                    <ul>
                        <li><span className="dot green"></span> Ağ Katmanı: OPERASYONEL</li>
                        <li><span className="dot green"></span> Veri Senkronizasyonu: %100</li>
                        <li><span className="dot green"></span> Güvenlik Protokolü: TLS 1.3</li>
                    </ul>
                </div>
            </div>

            {/* SAĞ TARAF: Giriş Formu */}
            <div className="login-right">
                <div className="form-wrapper">
                    <h2>Sisteme Giriş Yapın</h2>
                    <p className="sub-text">Lütfen devam etmek için kimlik bilgilerinizi girin.</p>

                    <form onSubmit={handleSubmit}>
                        <label className="input-label">E-POSTA ADRESİ</label>
                        <div className="input-field">
                            <span className="icon">👤</span>
                            <input 
                                type="email" 
                                name="email" 
                                placeholder="ornek@akillisehir.com" 
                                value={formData.email} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="label-row">
                            <label className="input-label">ŞİFRE</label>
                            <a href="#forgot" className="forgot-link">Şifremi Unuttum</a>
                        </div>
                        <div className="input-field">
                            <span className="icon">🔒</span>
                            <input 
                                type="password" 
                                name="password" 
                                placeholder="••••••••" 
                                value={formData.password} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="remember-row">
                            <label>
                                <input type="checkbox" /> Beni hatırla
                            </label>
                        </div>

                        <button type="submit" className="submit-btn">
                            GİRİŞ YAP →
                        </button>
                    </form>

                    {message && <p className={`message ${message.includes('başarılı') ? 'success' : 'error'}`}>{message}</p>}

                    {/* GEÇİCİ ROL TEST BUTONLARI (Backend rolleriyle eşitlendi: super_admin, admin, worker, citizen) */}
                    <div className="role-test-container">
                        <p className="test-title">Hızlı Test Paneli (Geçici Butonlar):</p>
                        <div className="role-test-buttons">
                            <button type="button" className="test-btn superadmin" onClick={() => handleTestLogin('super_admin')}>Süper Admin</button>
                            <button type="button" className="test-btn admin" onClick={() => handleTestLogin('admin')}>Admin</button>
                            <button type="button" className="test-btn personnel" onClick={() => handleTestLogin('worker')}>Saha Personeli</button>
                            <button type="button" className="test-btn citizen" onClick={() => handleTestLogin('citizen')}>Vatandaş</button>
                        </div>
                    </div>

                    <div className="register-redirect">
                        <p>Henüz bir hesabınız yok mu?</p>
                        <button type="button" className="outline-btn" onClick={() => navigate('/register')}>
                            YENİ HESAP OLUŞTUR
                        </button>
                    </div>

                    <div className="footer-links">
                        <a href="#yardim">YARDIM MERKEZİ</a>
                        <span>•</span>
                        <a href="#gizlilik">GİZLİLİK POLİTİKASI</a>
                        <span>•</span>
                        <a href="#sartlar">KULLANIM ŞARTLARI</a>
                    </div>
                </div>
            </div>
        </div>
    );
}