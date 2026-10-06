import { useEffect, useState } from 'react';
import API from '../../services/api';
import './AdminSettings.css';

const ROLE_LABELS = {
    admin: 'Belediye Yöneticisi',
    super_admin: 'Süper Yönetici',
    worker: 'Saha Personeli',
    citizen: 'Vatandaş',
};

const getInitials = (name = '') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || '?';

const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

export default function AdminSettings({ onProfileUpdate }) {
    const [profile, setProfile] = useState(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await API.get('/auth/me');
                const user = response.data?.user || response.data;
                setProfile(user);
                setName(user.name || '');
                setEmail(user.email || '');
            } catch (err) {
                console.error('Profil yüklenemedi:', err);
                setError('Profil bilgileri yüklenirken bir hata oluştu.');
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleSaveProfile = async () => {
        if (!profile?.id) return;

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const response = await API.patch('/users/me/profile', {
                name: name.trim(),
                email: email.trim(),
            });
            const user = response.data?.user || response.data;
            const updatedName = user?.name || name.trim();
            setProfile(user);
            setName(user?.name || '');
            setEmail(user?.email || '');
            localStorage.setItem('userName', updatedName);
            onProfileUpdate?.(updatedName);
            setSuccess('Profil bilgileriniz güncellendi.');
        } catch (err) {
            console.error('Profil güncellenemedi:', err);
            setError(err.response?.data?.error || err.response?.data?.hata || 'Profil güncellenirken bir hata oluştu.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-settings">
            <div className="settings-page-header">
                <div>
                    <h1>Hesap Ayarları</h1>
                    <p>
                        Giriş yaptığınız admin hesabının profil bilgilerini görüntüleyin ve
                        güncelleyin.
                    </p>
                </div>
            </div>

            {error && <p className="settings-message settings-message--error">{error}</p>}
            {success && <p className="settings-message settings-message--success">{success}</p>}

            <div className="settings-grid">
                <div className="settings-card settings-card--profile">
                    <div className="settings-card-header">
                        <h3><span className="card-dot"></span> Profil & Hesap</h3>
                        <span className="card-icon">👤</span>
                    </div>

                    {loading ? (
                        <div className="settings-loading">Profil bilgileri yükleniyor...</div>
                    ) : profile ? (
                        <div className="profile-section">
                            <div className="profile-avatar-wrap">
                                <div className="profile-avatar">{getInitials(name)}</div>
                            </div>
                            <div className="profile-fields">
                                <div className="field-row">
                                    <div className="field-group">
                                        <label>Ad Soyad</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                        />
                                    </div>
                                    <div className="field-group">
                                        <label>E-posta Adresi</label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="field-row">
                                    <div className="field-group">
                                        <label>Kullanıcı ID</label>
                                        <div className="readonly-field">SM-{profile.id}</div>
                                    </div>
                                    <div className="field-group">
                                        <label>Admin Rolü</label>
                                        <div className="readonly-field">
                                            {ROLE_LABELS[profile.role] || profile.role}
                                        </div>
                                    </div>
                                </div>
                                <div className="field-row">
                                    <div className="field-group">
                                        <label>Hesap Oluşturma</label>
                                        <div className="readonly-field">{formatDate(profile.createdAt)}</div>
                                    </div>
                                    <div className="field-group">
                                        <label>Son Güncelleme</label>
                                        <div className="readonly-field">{formatDate(profile.updatedAt)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="settings-loading">Profil bilgisi bulunamadı.</div>
                    )}
                </div>
            </div>

            <div className="settings-actions">
                <button
                    type="button"
                    className="settings-btn settings-btn--primary"
                    onClick={handleSaveProfile}
                    disabled={loading || saving || !profile}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                        <polyline points="17 21 17 13 7 13 7 21" />
                        <polyline points="7 3 7 8 15 8" />
                    </svg>
                    {saving ? 'Kaydediliyor...' : 'Profili Kaydet'}
                </button>
            </div>
        </div>
    );
}
