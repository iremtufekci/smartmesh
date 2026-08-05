import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import './PersonnelSettings.css';

const WORKER_STATUS_LABELS = {
    available: 'Müsait',
    busy: 'Meşgul',
    offline: 'Çevrimdışı',
};

const formatDate = (dateString) => {
    if (!dateString) return '—';

    return new Date(dateString).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

export default function PersonnelSettings({ userName = 'Personel' }) {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchProfile = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/auth/me');
            const user = response.data?.user || response.data;
            setProfile(user);
        } catch (err) {
            console.error('Profil bilgileri yüklenemedi:', err);
            setError(
                err.response?.data?.hata ||
                    err.response?.data?.error ||
                    'Profil bilgileri yüklenemedi.'
            );
            setProfile(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const displayName = profile?.name || userName;

    const initials = displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const profileInfo = useMemo(() => {
        if (!profile) return [];

        return [
            { label: 'E-posta Adresi', value: profile.email || '—' },
            { label: 'Telefon', value: profile.phone || '—' },
            { label: 'T.C. Kimlik No', value: profile.tcNo || profile.tc_no || '—' },
            {
                label: 'Hesap Durumu',
                value: profile.accountStatus === 'active' ? 'Aktif' : 'Askıda',
            },
            { label: 'Kayıt Tarihi', value: formatDate(profile.createdAt) },
        ];
    }, [profile]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('userName');
        navigate('/login');
    };

    return (
        <div className="personnel-settings">
            <div className="personnel-settings-breadcrumb">
                Ayarlar / Saha Personeli
            </div>

            {error && <p className="personnel-settings-error">{error}</p>}

            <div className="personnel-settings-layout">
                <div className="personnel-settings-main">
                    <div className="personnel-settings-profile-card">
                        {loading ? (
                            <div className="personnel-settings-loading">Profil bilgileri yükleniyor...</div>
                        ) : (
                            <>
                                <div className="personnel-settings-profile-top">
                                    <div className="personnel-settings-avatar">{initials}</div>
                                    <div>
                                        <h2>{displayName}</h2>
                                        <p>Saha Personeli</p>
                                        {profile?.workerStatus && (
                                            <div className="personnel-settings-badges">
                                                <span
                                                    className={`personnel-settings-badge ${profile.workerStatus}`}
                                                >
                                                    {WORKER_STATUS_LABELS[profile.workerStatus] ||
                                                        profile.workerStatus}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="personnel-settings-info-grid">
                                    {profileInfo.map((item) => (
                                        <div key={item.label} className="personnel-settings-info-item">
                                            <span>{item.label}</span>
                                            <strong>{item.value}</strong>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="personnel-settings-side">
                    <button
                        type="button"
                        className="personnel-settings-link-card personnel-settings-link-card--danger"
                        onClick={handleLogout}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Oturumu Kapat</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
