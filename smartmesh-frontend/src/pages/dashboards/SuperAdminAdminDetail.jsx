import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import './SuperAdminAdminDetail.css';
import './SuperAdminAdmins.css';

const ONLINE_WINDOW_MS = 30 * 60 * 1000;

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

const getInitials = (name = '') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || '?';

export default function SuperAdminAdminDetail({ adminId, onBack }) {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState('');
    const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);

    const fetchAdmin = useCallback(async () => {
        if (!adminId) return;

        setLoading(true);
        setError('');

        try {
            const response = await API.get(`/users/super-admin/${adminId}/profile`);
            const data = response.data;

            if (data.role !== 'admin') {
                setError('Bu kullanıcı bir belediye admini değil.');
                setAdmin(null);
                return;
            }

            setAdmin(data);
        } catch (err) {
            console.error('Admin profili yüklenemedi:', err);
            setError('Admin profili yüklenirken bir hata oluştu.');
            setAdmin(null);
        } finally {
            setLoading(false);
        }
    }, [adminId]);

    useEffect(() => {
        fetchAdmin();
    }, [fetchAdmin]);

    const isOnline = useMemo(() => {
        if (admin?.isOnline !== undefined) return admin.isOnline;
        if (!admin?.lastLoginAt) return false;
        return Date.now() - new Date(admin.lastLoginAt).getTime() <= ONLINE_WINDOW_MS;
    }, [admin?.isOnline, admin?.lastLoginAt]);

    const handleRevokeAdmin = async () => {
        if (!admin) return;

        setActionLoading(true);
        setActionError('');

        try {
            await API.patch(`/users/admins/${admin.id}/revoke-admin`);
            setShowRevokeConfirm(false);
            onBack();
        } catch (err) {
            setActionError(err.response?.data?.error || 'Admin yetkisi kaldırılırken bir hata oluştu.');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="superadmin-admin-detail">
                <div className="superadmin-admin-detail-empty">Admin profili yükleniyor...</div>
            </div>
        );
    }

    if (error || !admin) {
        return (
            <div className="superadmin-admin-detail">
                <button type="button" className="superadmin-admin-detail-back" onClick={onBack}>
                    ← Listeye Dön
                </button>
                <div className="superadmin-admin-detail-empty">{error || 'Admin bulunamadı.'}</div>
            </div>
        );
    }

    return (
        <div className="superadmin-admin-detail">
            <button type="button" className="superadmin-admin-detail-back" onClick={onBack}>
                ← Listeye Dön
            </button>

            <div className="superadmin-admin-detail-header">
                <div>
                    <span className="superadmin-admin-detail-badge">
                        BL-ADM-{String(admin.id).padStart(3, '0')}
                    </span>
                    <h1>Admin Profili</h1>
                    <p>Belediye admin hesabının detaylı bilgileri ve yetki yönetimi.</p>
                </div>
            </div>

            <div className="superadmin-admin-detail-hero-card">
                <span className="superadmin-admin-detail-avatar">{getInitials(admin.name)}</span>
                <div className="superadmin-admin-detail-hero-info">
                    <h2>{admin.name}</h2>
                    <p>{admin.email}</p>
                    <span className="superadmin-admin-detail-status-pill active">
                        BELEDİYE ADMİN
                    </span>
                </div>
            </div>

            <div className="superadmin-admin-detail-grid">
                <div className="superadmin-admin-detail-card">
                    <span>Rol</span>
                    <strong>Belediye Admin</strong>
                </div>
                <div className="superadmin-admin-detail-card">
                    <span>Son Giriş</span>
                    <strong>{formatDateTime(admin.lastLoginAt)}</strong>
                </div>
                <div className="superadmin-admin-detail-card">
                    <span>Online Durumu</span>
                    <strong>{isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}</strong>
                </div>
                <div className="superadmin-admin-detail-card">
                    <span>Kayıt Tarihi</span>
                    <strong>{formatDateTime(admin.createdAt)}</strong>
                </div>
            </div>

            <div className="superadmin-admin-detail-actions-card">
                <h3>Yetki Yönetimi</h3>

                {actionError && <p className="superadmin-admin-detail-error">{actionError}</p>}

                <div className="superadmin-admin-detail-action-block">
                    <p>
                        <strong>{admin.name}</strong> kullanıcısının admin yetkisini kaldırdığınızda
                        vatandaş rolüne döner. Hesap askıya alınmaz; yalnızca admin paneline erişimi
                        sona erer.
                    </p>
                    <button
                        type="button"
                        className="superadmin-admin-detail-btn superadmin-admin-detail-btn--danger"
                        onClick={() => setShowRevokeConfirm(true)}
                        disabled={actionLoading}
                    >
                        Yetkileri Kaldır
                    </button>
                </div>
            </div>

            {showRevokeConfirm && (
                <div
                    className="superadmin-promote-modal-backdrop"
                    onClick={() => !actionLoading && setShowRevokeConfirm(false)}
                    role="presentation"
                >
                    <div
                        className="superadmin-promote-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="revoke-detail-modal-title"
                    >
                        <h3 id="revoke-detail-modal-title">Admin Yetkisini Kaldır</h3>
                        <p>
                            <strong>{admin.name}</strong> kullanıcısını vatandaş yapmak istediğinize
                            emin misiniz?
                        </p>
                        <p className="superadmin-promote-modal-note">
                            Kullanıcı admin listesinden çıkar ve vatandaşlar sekmesinde görünür.
                        </p>
                        <div className="superadmin-promote-modal-actions">
                            <button
                                type="button"
                                className="superadmin-promote-modal-btn superadmin-promote-modal-btn--cancel"
                                onClick={() => setShowRevokeConfirm(false)}
                                disabled={actionLoading}
                            >
                                İptal
                            </button>
                            <button
                                type="button"
                                className="superadmin-promote-modal-btn superadmin-promote-modal-btn--confirm superadmin-promote-modal-btn--danger"
                                onClick={handleRevokeAdmin}
                                disabled={actionLoading}
                            >
                                {actionLoading ? 'Kaldırılıyor...' : 'Yetkileri Kaldır'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
