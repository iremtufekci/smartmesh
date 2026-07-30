import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import './Register.css'; // Stil dosyamız buradan yükleniyor

export default function Register() {
    const navigate = useNavigate(); // SPA uyumlu yönlendirme için
    const [registerType, setRegisterType] = useState('citizen'); // 'citizen' veya 'personnel'

    const [formData, setFormData] = useState({
        name: '',
        tcNo: '',
        phone: '',
        email: '',
        password: '',
        termsAccepted: false
    });

    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ 
            ...formData, 
            [name]: type === 'checkbox' ? checked : value 
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.termsAccepted) {
            setMessage('Lütfen kullanım koşullarını ve KVKK metnini onaylayın.');
            return;
        }

        try {
            const payload = {
                name: formData.name,
                username: formData.tcNo,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                role: registerType === 'citizen' ? 'citizen' : 'personnel'
            };

            await API.post('/auth/register', payload);
            setMessage('Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...');
            
            // Sayfa yenilemeden akıcı geçiş
            setTimeout(() => {
                navigate('/login');
            }, 1500);

        } catch (error) {
            setMessage(error.response?.data?.hata || 'Kayıt sırasında bir hata oluştu.');
        }
    };

    return (
        <div className="register-container">
            
            {/* SOL TARAF: Kurumsal Lacivert Alan */}
            <div className="register-left">
                <div className="brand-logo">
                    <span>🛡️</span> SmartMesh
                </div>

                <div className="left-hero">
                    <h1>Şehri Yeniden Tanımlayın.</h1>
                    <p>
                        Altyapı yönetiminde yeni bir dönem. Vatandaşlarımız için şeffaf, saha personellerimiz için yüksek verimli bir ekosistem inşa ediyoruz.
                    </p>
                </div>

                <div className="system-info">
                    <div>⚡ MUNICIPAL_VER_4.02</div>
                    <div>🟢 SYSTEM_STATUS: OPERATIONAL</div>
                    <div className="copyright">
                        SMARTMESH MUNICIPAL INFRASTRUCTURE © 2026
                    </div>
                </div>
            </div>

            {/* SAĞ TARAF: Kayıt Formu */}
            <div className="register-right">
                <div className="register-form-wrapper">
                    
                    <h2>Yeni Hesap Oluştur</h2>
                    <p className="register-sub-text">Lütfen kayıt türünü seçerek devam edin.</p>

                    {/* Sekme Seçici (Vatandaş / Saha Görevlisi) */}
                    <div className="tab-container">
                        <button 
                            type="button"
                            onClick={() => setRegisterType('citizen')}
                            className={`tab-btn ${registerType === 'citizen' ? 'active' : 'inactive'}`}
                        >
                            VATANDAŞ KAYDI
                        </button>
                        <button 
                            type="button"
                            onClick={() => setRegisterType('personnel')}
                            className={`tab-btn ${registerType === 'personnel' ? 'active' : 'inactive'}`}
                        >
                            SAHA GÖREVLİSİ KAYDI
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="form-group">
                        <div className="input-group">
                            <label>AD SOYAD</label>
                            <input 
                                type="text" 
                                name="name" 
                                placeholder="Ahmet Yılmaz" 
                                value={formData.name} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="input-group">
                            <label>T.C. KİMLİK NUMARASI</label>
                            <input 
                                type="text" 
                                name="tcNo" 
                                placeholder="00000000000" 
                                maxLength="11"
                                value={formData.tcNo} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="input-group">
                            <label>TELEFON NUMARASI</label>
                            <input 
                                type="text" 
                                name="phone" 
                                placeholder="0(5XX) XXX XX XX" 
                                value={formData.phone} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="input-group">
                            <label>E-POSTA ADRESİ</label>
                            <input 
                                type="email" 
                                name="email" 
                                placeholder="ornek@belediye.gov.tr" 
                                value={formData.email} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="input-group">
                            <label>ŞİFRE</label>
                            <input 
                                type="password" 
                                name="password" 
                                placeholder="••••••••" 
                                value={formData.password} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="terms-group">
                            <input 
                                type="checkbox" 
                                name="termsAccepted" 
                                checked={formData.termsAccepted} 
                                onChange={handleChange} 
                            />
                            <span>Kullanım Koşullarını ve KVKK Aydınlatma Metni'ni okudum, kabul ediyorum.</span>
                        </div>

                        <button type="submit" className="submit-btn">
                            KAYIT OL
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

                    {/* Giriş sayfasına yenilemeden geçiş */}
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