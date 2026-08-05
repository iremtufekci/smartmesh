import { useCallback, useEffect, useState } from 'react';
import API from '../../services/api';
import './SuperAdminAdmins.css';

const formatDateTime = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function SuperAdminAdmins({ onViewAdmin }) {
    const [stats, setStats] = useState({ total: 0, online: 0, suspended: 0 });
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [revokingId, setRevokingId] = useState(null);
    const [revokeMessage, setRevokeMessage] = useState('');
    const [revokeError, setRevokeError] = useState('');
    const [revokeConfirmAdmin, setRevokeConfirmAdmin] = useState(null);

    const fetchAdmins = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/users/admins');
            setStats(response.data.stats || { total: 0, online: 0, suspended: 0 });
            setAdmins(response.data.admins || []);
        } catch (err) {
            console.error('Admin listesi yüklenemedi:', err);
            setError('Yönetici bilgileri yüklenirken bir hata oluştu.');
            setStats({ total: 0, online: 0, suspended: 0 });
            setAdmins([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAdmins();
    }, [fetchAdmins]);

    const handleRevokeAdmin = async (admin) => {
        setRevokingId(admin.id);
        setRevokeMessage('');
        setRevokeError('');
        setRevokeConfirmAdmin(null);

        try {
            const response = await API.patch(`/users/admins/${admin.id}/revoke-admin`);
            setRevokeMessage(response.data.mesaj || `${admin.name} vatandaş yapıldı.`);
            await fetchAdmins();
        } catch (err) {
            setRevokeError(
                err.response?.data?.error || 'Admin yetkisi kaldırılırken bir hata oluştu.'
            );
        } finally {
            setRevokingId(null);
        }
    };

    const offlineCount = Math.max(0, (stats.total || 0) - (stats.online || 0));

    return (
        <div className="superadmin-admins">
            <div className="superadmin-admins-header">
                <div>
                    <span className="superadmin-admins-badge">Super Admin · ID: SM-9921-X</span>
                    <h1>Yönetici Yönetimi</h1>
                    <p>Belediye admin hesaplarını görüntüleyin ve yetki yönetimi yapın.</p>
                </div>
            </div>

            {error && <p className="superadmin-admins-error">{error}</p>}
            {revokeMessage && <p className="superadmin-admins-success">{revokeMessage}</p>}
            {revokeError && <p className="superadmin-admins-error">{revokeError}</p>}

            <div className="superadmin-admins-stats">
                <div className="superadmin-admins-stat superadmin-admins-stat--blue">
                    <div className="superadmin-admins-stat-top">
                        <span>TOPLAM ADMIN</span>
                        <em>ADM-001</em>
                    </div>
                    <h2>{loading ? '—' : stats.total}</h2>
                    <p>Kayıtlı admin hesapları</p>
                </div>
                <div className="superadmin-admins-stat superadmin-admins-stat--green">
                    <div className="superadmin-admins-stat-top">
                        <span>ONLINE</span>
                        <em>ADM-002</em>
                    </div>
                    <h2>{loading ? '—' : stats.online}</h2>
                    <p>Son 30 dk içinde giriş yapan</p>
                </div>
                <div className="superadmin-admins-stat superadmin-admins-stat--red">
                    <div className="superadmin-admins-stat-top">
                        <span>ÇEVRİMDIŞI</span>
                        <em>ADM-003</em>
                    </div>
                    <h2>{loading ? '—' : offlineCount}</h2>
                    <p>Şu an çevrimdışı adminler</p>
                </div>
            </div>

            <div className="superadmin-admins-card">
                <div className="superadmin-admins-card-header">
                    <h3>Belediye Admin Hesapları</h3>
                    <button
                        type="button"
                        className="superadmin-admins-link"
                        onClick={fetchAdmins}
                    >
                        Yenile
                    </button>
                </div>
                <div className="superadmin-admins-table-wrap">
                    {loading ? (
                        <div className="superadmin-admins-empty">Admin listesi yükleniyor...</div>
                    ) : admins.length === 0 ? (
                        <div className="superadmin-admins-empty">Kayıtlı admin hesabı bulunmuyor.</div>
                    ) : (
                        <table className="superadmin-admins-table">
                            <thead>
                                <tr>
                                    <th>ADMIN ID</th>
                                    <th>AD SOYAD</th>
                                    <th>E-POSTA</th>
                                    <th>SON GİRİŞ</th>
                                    <th>ONLINE</th>
                                    <th>İŞLEMLER</th>
                                </tr>
                            </thead>
                            <tbody>
                                {admins.map((admin) => (
                                    <tr key={admin.id}>
                                        <td className="mono">BL-ADM-{String(admin.id).padStart(3, '0')}</td>
                                        <td><strong>{admin.name}</strong></td>
                                        <td className="muted">{admin.email}</td>
                                        <td className="muted">{formatDateTime(admin.lastLoginAt)}</td>
                                        <td>
                                            <span className={`superadmin-admins-pill ${admin.isOnline ? 'active' : 'suspended'}`}>
                                                {admin.isOnline ? 'EVET' : 'HAYIR'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="superadmin-admins-row-actions">
                                                <button
                                                    type="button"
                                                    className="superadmin-admins-revoke-btn"
                                                    onClick={() => setRevokeConfirmAdmin(admin)}
                                                    disabled={revokingId === admin.id}
                                                >
                                                    {revokingId === admin.id ? 'Kaldırılıyor...' : 'Yetkileri Kaldır'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="superadmin-admins-profile-btn"
                                                    onClick={() => onViewAdmin(admin.id)}
                                                >
                                                    Profili İncele
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {revokeConfirmAdmin && (
                <div
                    className="superadmin-promote-modal-backdrop"
                    onClick={() => !revokingId && setRevokeConfirmAdmin(null)}
                    role="presentation"
                >
                    <div
                        className="superadmin-promote-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="revoke-modal-title"
                    >
                        <h3 id="revoke-modal-title">Admin Yetkisini Kaldır</h3>
                        <p>
                            <strong>{revokeConfirmAdmin.name}</strong> kullanıcısının belediye admin
                            yetkisini kaldırmak istiyor musunuz?
                        </p>
                        <p className="superadmin-promote-modal-note">
                            Bu işlemden sonra kullanıcı vatandaş rolüne döner ve admin paneline erişemez.
                            Hesap askıya alınmaz.
                        </p>
                        <div className="superadmin-promote-modal-actions">
                            <button
                                type="button"
                                className="superadmin-promote-modal-btn superadmin-promote-modal-btn--cancel"
                                onClick={() => setRevokeConfirmAdmin(null)}
                                disabled={Boolean(revokingId)}
                            >
                                İptal
                            </button>
                            <button
                                type="button"
                                className="superadmin-promote-modal-btn superadmin-promote-modal-btn--confirm superadmin-promote-modal-btn--danger"
                                onClick={() => handleRevokeAdmin(revokeConfirmAdmin)}
                                disabled={Boolean(revokingId)}
                            >
                                {revokingId ? 'Kaldırılıyor...' : 'Yetkileri Kaldır'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
