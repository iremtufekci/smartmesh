import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePortalIdentity } from '../../context/PortalIdentityContext';
import API from '../../services/api';
import './Login.css';

export default function Login() {
    const navigate = useNavigate();
    const { logoSrc } = usePortalIdentity();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [message, setMessage] = useState('');
    const [isSuspendedError, setIsSuspendedError] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (isSuspendedError) {
            setIsSuspendedError(false);
            setMessage('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSuspendedError(false);

        try {
            const response = await API.post('/auth/login', {
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
            });

            const userRole = response.data.user?.role || 'citizen';
            const userName = response.data.user?.name || 'Kullanıcı';

            localStorage.setItem('token', response.data.token);
            localStorage.setItem('role', userRole);
            localStorage.setItem('userName', userName);

            setMessage('Giriş başarılı! Yönlendiriliyorsunuz...');

            setTimeout(() => {
                redirectByRole(userRole);
            }, 600);
        } catch (error) {
            const suspended = error.response?.data?.suspended;
            const rawError =
                error.response?.data?.error ||
                error.response?.data?.hata ||
                'Giriş yapılırken bir hata oluştu.';
            const errorText = typeof rawError === 'string' ? rawError : 'Giriş yapılırken bir hata oluştu.';
            setMessage(errorText);
            setIsSuspendedError(!!suspended);
        }
    };

    const redirectByRole = (role) => {
        if (role === 'super_admin') {
            navigate('/superadmin-dashboard');
        } else if (role === 'admin') {
            navigate('/admin-dashboard');
        } else if (role === 'worker') {
            navigate('/personnel-dashboard');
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
                    <div className="login-brand-logo">
                        <img src={logoSrc} alt="SmartMesh" className="login-brand-logo-image" />
                    </div>
                    <h1>Milli Altyapı Ağı</h1>
                    <p>Şehrin dijital sinir sistemi. Vatandaşlar, personel ve yöneticiler için entegre altyapı yönetim platformu.</p>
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

                    {message && (
                        <p className={`message ${String(message).includes('başarılı') ? 'success' : isSuspendedError ? 'suspended' : 'error'}`}>
                            {message}
                        </p>
                    )}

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