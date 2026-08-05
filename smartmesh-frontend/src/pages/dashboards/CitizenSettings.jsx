import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import './CitizenSettings.css';

export default function CitizenSettings({ onProfileUpdate }) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', phone: '' });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [deactivating, setDeactivating] = useState(false);
    const [toast, setToast] = useState('');

    const loadProfile = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/auth/me');
            const user = response.data;
            setProfile(user);
            setForm({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
            });
        } catch (err) {
            console.error('Profil yüklenemedi:', err);
            setError('Profil bilgileri yüklenemedi.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(''), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    const showToast = (text) => {
        setToast(text);
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        setError('');
        setMessage('');

        try {
            const response = await API.patch('/users/me/profile', {
                name: form.name,
                email: form.email,
                phone: form.phone,
            });

            const user = response.data.user;
            setProfile(user);
            localStorage.setItem('userName', user.name);
            onProfileUpdate?.(user.name);
            setMessage('Profil bilgileriniz kaydedildi.');
        } catch (err) {
            setError(err.response?.data?.error || 'Profil güncellenemedi.');
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async () => {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('Yeni şifreler eşleşmiyor.');
            return;
        }

        setPasswordSaving(true);
        setPasswordError('');

        try {
            await API.patch('/users/me/password', {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });

            setShowPasswordModal(false);
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setError('');
            setMessage('');
            showToast('Şifreniz güncellendi.');
        } catch (err) {
            setPasswordError(
                err.response?.data?.error || err.response?.data?.hata || 'Şifre güncellenemedi.'
            );
        } finally {
            setPasswordSaving(false);
        }
    };

    const handleDeactivate = async () => {
        const confirmed = window.confirm(
            'Hesabınızı devre dışı bırakmak istediğinize emin misiniz? Bildirimler duracak ve oturumunuz kapatılacaktır.'
        );
        if (!confirmed) return;

        setDeactivating(true);
        setError('');

        try {
            await API.patch('/users/me/deactivate');
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            localStorage.removeItem('userName');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || 'Hesap devre dışı bırakılamadı.');
            setDeactivating(false);
        }
    };

    if (loading) {
        return <div className="citizen-settings-loading">Ayarlar yükleniyor...</div>;
    }

    const userRef = profile?.id ? `SM-USR-${String(profile.id).padStart(4, '0')}` : '—';

    return (
        <div className="citizen-settings">
            <header className="citizen-settings-header">
                <h1>Hesap Ayarları</h1>
                <p>
                    SmartMesh altyapı ağı için profil ve güvenlik tercihlerinizi yönetin.
                </p>
            </header>

            {message && <p className="citizen-settings-message">{message}</p>}
            {error && <p className="citizen-settings-error">{error}</p>}

            <section className="citizen-settings-card">
                <div className="citizen-settings-card-head">
                    <div className="citizen-settings-card-title">
                        <span className="citizen-settings-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                        </span>
                        <h2>Profil Bilgileri</h2>
                    </div>
                    <span className="citizen-settings-ref">{userRef}</span>
                </div>

                <div className="citizen-settings-form-grid">
                    <label className="citizen-settings-field">
                        <span>AD SOYAD</span>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        />
                    </label>
                    <label className="citizen-settings-field">
                        <span>E-POSTA ADRESİ</span>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                        />
                    </label>
                    <label className="citizen-settings-field citizen-settings-field--full">
                        <span>TELEFON NUMARASI</span>
                        <input
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                            placeholder="+90 (5xx) xxx xx xx"
                        />
                    </label>
                </div>

                <div className="citizen-settings-card-actions">
                    <button
                        type="button"
                        className="citizen-settings-btn citizen-settings-btn--primary"
                        onClick={handleSaveProfile}
                        disabled={saving}
                    >
                        {saving ? 'Kaydediliyor...' : 'Profili Kaydet'}
                    </button>
                </div>
            </section>

            <section className="citizen-settings-card">
                <div className="citizen-settings-card-head">
                    <div className="citizen-settings-card-title">
                        <span className="citizen-settings-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                        </span>
                        <h2>Güvenlik</h2>
                    </div>
                    <span className="citizen-settings-ref">SEC-PROT-AES256</span>
                </div>

                <div className="citizen-settings-security-list">
                    <div className="citizen-settings-security-row">
                        <div>
                            <strong>Şifre Değiştir</strong>
                            <p>Hesap güvenliğiniz için şifrenizi düzenli olarak güncelleyin.</p>
                        </div>
                        <button
                            type="button"
                            className="citizen-settings-btn citizen-settings-btn--outline"
                            onClick={() => setShowPasswordModal(true)}
                        >
                            Şifreyi Güncelle
                        </button>
                    </div>
                </div>
            </section>

            <section className="citizen-settings-card citizen-settings-card--danger">
                <h2>Hesabı Devre Dışı Bırak</h2>
                <p>
                    Hesabınızı devre dışı bıraktığınızda tüm vatandaş bildirimleri ve uyarılar durdurulur.
                    Verileriniz belediye gizlilik standartlarına göre arşivlenir.
                </p>
                <button
                    type="button"
                    className="citizen-settings-btn citizen-settings-btn--danger"
                    onClick={handleDeactivate}
                    disabled={deactivating}
                >
                    {deactivating ? 'İşleniyor...' : 'HESABI DEVRE DIŞI BIRAK'}
                </button>
            </section>

            {showPasswordModal && (
                <div className="citizen-settings-modal-backdrop" onClick={() => setShowPasswordModal(false)}>
                    <div className="citizen-settings-modal" onClick={(e) => e.stopPropagation()} role="dialog">
                        <h3>Şifreyi Güncelle</h3>
                        <label className="citizen-settings-field">
                            <span>MEVCUT ŞİFRE</span>
                            <input
                                type="password"
                                value={passwordForm.currentPassword}
                                onChange={(e) =>
                                    setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                                }
                            />
                        </label>
                        <label className="citizen-settings-field">
                            <span>YENİ ŞİFRE</span>
                            <input
                                type="password"
                                value={passwordForm.newPassword}
                                onChange={(e) =>
                                    setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                                }
                            />
                        </label>
                        <label className="citizen-settings-field">
                            <span>YENİ ŞİFRE (TEKRAR)</span>
                            <input
                                type="password"
                                value={passwordForm.confirmPassword}
                                onChange={(e) =>
                                    setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                                }
                            />
                        </label>
                        {passwordError && <p className="citizen-settings-error">{passwordError}</p>}
                        <div className="citizen-settings-modal-actions">
                            <button
                                type="button"
                                className="citizen-settings-btn citizen-settings-btn--outline"
                                onClick={() => setShowPasswordModal(false)}
                            >
                                İptal
                            </button>
                            <button
                                type="button"
                                className="citizen-settings-btn citizen-settings-btn--primary"
                                onClick={handlePasswordSubmit}
                                disabled={passwordSaving}
                            >
                                {passwordSaving ? 'Kaydediliyor...' : 'Kaydet'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {toast && (
                <div className="citizen-settings-toast" role="status" aria-live="polite">
                    {toast}
                </div>
            )}
        </div>
    );
}
