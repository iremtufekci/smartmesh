import { useNavigate } from 'react-router-dom';
import { usePortalIdentity } from '../../context/PortalIdentityContext';
import API from '../../services/api';
import RegisterFormFields from '../../components/auth/RegisterFormFields';
import { useRegisterForm } from '../../hooks/useRegisterForm';
import './Register.css';

export default function Register() {
    const navigate = useNavigate();
    const { logoSrc } = usePortalIdentity();
    const {
        formData,
        fieldErrors,
        message,
        submitting,
        setMessage,
        setSubmitting,
        handleChange,
        handleBlur,
        validateAndBuildPayload,
    } = useRegisterForm('citizen');

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = validateAndBuildPayload();
        if (!payload) return;

        setSubmitting(true);
        setMessage('');

        try {
            await API.post('/auth/register', payload);
            setMessage('Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...');
            setTimeout(() => navigate('/login'), 1500);
        } catch (error) {
            setMessage(error.response?.data?.hata || 'Kayıt sırasında bir hata oluştu.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="register-container">
            <div className="register-left">
                <div className="brand-logo">
                    <img src={logoSrc} alt="SmartMesh" className="brand-logo-image" />
                </div>

                <div className="left-hero">
                    <h1>Şehri Yeniden Tanımlayın.</h1>
                    <p>
                        Altyapı yönetiminde yeni bir dönem. Vatandaşlarımız için şeffaf, saha
                        personellerimiz için yüksek verimli bir ekosistem inşa ediyoruz.
                    </p>
                </div>

                <div className="register-rules-box">
                    <strong>Kayıt Kuralları</strong>
                    <ul>
                        <li>Ad soyad birlikte ve en az 2 kelime olmalıdır</li>
                        <li>T.C. kimlik numarası 11 haneli olmalıdır</li>
                        <li>Telefon 05XX formatında olmalıdır</li>
                        <li>Şifre en az 8 karakter, büyük/küçük harf ve rakam içermelidir</li>
                    </ul>
                </div>

                <div className="system-info">
                    <div className="copyright">SMARTMESH MUNICIPAL INFRASTRUCTURE © 2026</div>
                </div>
            </div>

            <div className="register-right">
                <div className="register-form-wrapper">
                    <div className="tab-container">
                        <button type="button" className="tab-btn active">
                            VATANDAŞ KAYDI
                        </button>
                        <button
                            type="button"
                            className="tab-btn inactive"
                            onClick={() => navigate('/register/personnel')}
                        >
                            SAHA PERSONELİ KAYDI
                        </button>
                    </div>
                    <h2>Yeni Hesap Oluştur</h2>
                    <p className="register-sub-text">
                        SmartMesh altyapı bildirim sistemi için vatandaş hesabı oluşturun.
                    </p>

                    <form onSubmit={handleSubmit} className="form-group" noValidate>
                        <RegisterFormFields
                            formData={formData}
                            fieldErrors={fieldErrors}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            termsLabel="Kullanım Koşullarını ve KVKK Aydınlatma Metni'ni okudum, kabul ediyorum."
                        />

                        <button type="submit" className="submit-btn" disabled={submitting}>
                            {submitting ? 'KAYIT YAPILIYOR...' : 'KAYIT OL'}
                        </button>
                    </form>

                    {message && (
                        <p className={`form-message ${message.includes('başarılı') ? 'success' : 'error'}`}>
                            {message}
                        </p>
                    )}

                    <div className="divider">
                        <span>VEYA</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="secondary-outline-btn"
                    >
                        ZATEN HESABINIZ VAR MI? GİRİŞ YAP
                    </button>
                </div>
            </div>
        </div>
    );
}
