import { useNavigate } from 'react-router-dom';
import { usePortalIdentity } from '../../context/PortalIdentityContext';
import API from '../../services/api';
import RegisterFormFields from '../../components/auth/RegisterFormFields';
import { useRegisterForm } from '../../hooks/useRegisterForm';
import './Register.css';

export default function RegisterPersonnel() {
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
    } = useRegisterForm('worker');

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
                    <h1>Saha Operasyonlarına Katılın.</h1>
                    <p>
                        Atanan görevleri yönetin, sahada konum paylaşın ve altyapı müdahalelerini
                        gerçek zamanlı olarak sisteme işleyin.
                    </p>
                </div>

                <div className="register-rules-box">
                    <strong>Personel Kayıt Kuralları</strong>
                    <ul>
                        <li>Kurumsal veya kişisel e-posta kullanılabilir</li>
                        <li>Telefon numarası saha iletişimi için zorunludur</li>
                        <li>Şifre güvenlik kurallarına uymalıdır</li>
                        <li>Görev atamaları yönetici panelinden yapılır</li>
                    </ul>
                </div>

                <div className="system-info">
                    <div className="copyright">SMARTMESH SAHA OPERASYONLARI © 2026</div>
                </div>
            </div>

            <div className="register-right">
                <div className="register-form-wrapper">
                    <div className="tab-container">
                        <button
                            type="button"
                            className="tab-btn inactive"
                            onClick={() => navigate('/register')}
                        >
                            VATANDAŞ KAYDI
                        </button>
                        <button type="button" className="tab-btn active">
                            SAHA PERSONELİ KAYDI
                        </button>
                    </div>
                    <h2>Personel Hesabı Oluştur</h2>
                    <p className="register-sub-text">
                        SmartMesh saha ekibi için personel hesabı oluşturun.
                    </p>

                    <form onSubmit={handleSubmit} className="form-group" noValidate>
                        <RegisterFormFields
                            formData={formData}
                            fieldErrors={fieldErrors}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            termsLabel="Personel kullanım koşullarını ve KVKK Aydınlatma Metni'ni okudum, kabul ediyorum."
                        />

                        <button type="submit" className="submit-btn" disabled={submitting}>
                            {submitting ? 'KAYIT YAPILIYOR...' : 'PERSONEL KAYDI OLUŞTUR'}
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
