import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../../services/api';
import './SuperAdminAdminDetail.css';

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

const WORKER_STATUS_LABELS = {
    available: 'Müsait',
    busy: 'Meşgul',
    offline: 'Çevrimdışı',
};

const ROLE_LABELS = {
    worker: 'Saha Personeli',
    citizen: 'Vatandaş',
};

export default function SuperAdminUserDetail({ userId, onBack }) {
    const [user, setUser] = useState(null);
    const [extra, setExtra] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [suspensionReason, setSuspensionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState('');
    const [actionSuccess, setActionSuccess] = useState('');

    const fetchUser = useCallback(async () => {
        if (!userId) return;

        setLoading(true);
        setError('');

        try {
            const [userResponse, managedResponse] = await Promise.all([
                API.get(`/users/${userId}`),
                API.get('/users/managed'),
            ]);

            const data = userResponse.data;

            if (!['worker', 'citizen'].includes(data.role)) {
                setError('Bu kullanıcı saha personeli veya vatandaş değil.');
                setUser(null);
                return;
            }

            const managedList =
                data.role === 'worker'
                    ? managedResponse.data.workers || []
                    : managedResponse.data.citizens || [];

            const managedUser = managedList.find((item) => item.id === data.id);

            setUser(data);
            setExtra(managedUser || {});
        } catch (err) {
            console.error('Kullanıcı profili yüklenemedi:', err);
            setError('Kullanıcı profili yüklenirken bir hata oluştu.');
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const isOnline = useMemo(() => {
        if (!user?.lastLoginAt) return false;
        return Date.now() - new Date(user.lastLoginAt).getTime() <= ONLINE_WINDOW_MS;
    }, [user?.lastLoginAt]);

    const isSuspended = user?.accountStatus === 'suspended';
    const isWorker = user?.role === 'worker';

    const handleSuspend = async () => {
        if (!user) return;

        setActionLoading(true);
        setActionError('');
        setActionSuccess('');

        try {
            const response = await API.patch(`/users/managed/${user.id}/account-status`, {
                accountStatus: 'suspended',
                suspensionReason,
            });

            setUser(response.data.user);
            setSuspensionReason('');
            setActionSuccess('Hesap askıya alındı.');
        } catch (err) {
            setActionError(err.response?.data?.error || 'Askıya alma işlemi başarısız.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleUnsuspend = async () => {
        if (!user) return;

        setActionLoading(true);
        setActionError('');
        setActionSuccess('');

        try {
            const response = await API.patch(`/users/managed/${user.id}/account-status`, {
                accountStatus: 'active',
            });

            setUser(response.data.user);
            setActionSuccess('Hesap tekrar aktifleştirildi.');
        } catch (err) {
            setActionError(err.response?.data?.error || 'Askıdan kaldırma işlemi başarısız.');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="superadmin-admin-detail">
                <div className="superadmin-admin-detail-empty">Profil yükleniyor...</div>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="superadmin-admin-detail">
                <button type="button" className="superadmin-admin-detail-back" onClick={onBack}>
                    ← Listeye Dön
                </button>
                <div className="superadmin-admin-detail-empty">{error || 'Kullanıcı bulunamadı.'}</div>
            </div>
        );
    }

    const idLabel = isWorker
        ? `SM-PER-${String(user.id).padStart(3, '0')}`
        : `SM-VAT-${String(user.id).padStart(3, '0')}`;

    return (
        <div className="superadmin-admin-detail">
            <button type="button" className="superadmin-admin-detail-back" onClick={onBack}>
                ← Listeye Dön
            </button>

            <div className="superadmin-admin-detail-header">
                <div>
                    <span className="superadmin-admin-detail-badge">{idLabel}</span>
                    <h1>{ROLE_LABELS[user.role]} Profili</h1>
                    <p>Hesap bilgileri, durum ve askıya alma yönetimi.</p>
                </div>
            </div>

            <div className="superadmin-admin-detail-hero-card">
                <span className="superadmin-admin-detail-avatar">{getInitials(user.name)}</span>
                <div className="superadmin-admin-detail-hero-info">
                    <h2>{user.name}</h2>
                    <p>{user.email}</p>
                    <span className={`superadmin-admin-detail-status-pill ${isSuspended ? 'suspended' : 'active'}`}>
                        {isSuspended ? 'ASKIDA' : 'AKTİF'}
                    </span>
                </div>
            </div>

            <div className="superadmin-admin-detail-grid">
                <div className="superadmin-admin-detail-card">
                    <span>Rol</span>
                    <strong>{ROLE_LABELS[user.role]}</strong>
                </div>
                <div className="superadmin-admin-detail-card">
                    <span>Son Giriş</span>
                    <strong>{formatDateTime(user.lastLoginAt)}</strong>
                </div>
                <div className="superadmin-admin-detail-card">
                    <span>Online Durumu</span>
                    <strong>{isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}</strong>
                </div>
                <div className="superadmin-admin-detail-card">
                    <span>Kayıt Tarihi</span>
                    <strong>{formatDateTime(user.createdAt)}</strong>
                </div>
                {isWorker ? (
                    <>
                        <div className="superadmin-admin-detail-card">
                            <span>Saha Durumu</span>
                            <strong>{WORKER_STATUS_LABELS[user.workerStatus] || '—'}</strong>
                        </div>
                        <div className="superadmin-admin-detail-card">
                            <span>Aktif Görev</span>
                            <strong>{extra.activeTasks ?? 0}</strong>
                        </div>
                    </>
                ) : (
                    <div className="superadmin-admin-detail-card">
                        <span>Toplam Bildirim</span>
                        <strong>{extra.reportCount ?? 0}</strong>
                    </div>
                )}
            </div>

            {isSuspended && user.suspensionReason && (
                <div className="superadmin-admin-detail-suspension-box">
                    <span>Kullanıcıya Gösterilen Askı Mesajı</span>
                    <p>{user.suspensionReason}</p>
                </div>
            )}

            <div className="superadmin-admin-detail-actions-card">
                <h3>Hesap Yönetimi</h3>

                {actionSuccess && <p className="superadmin-admin-detail-success">{actionSuccess}</p>}
                {actionError && <p className="superadmin-admin-detail-error">{actionError}</p>}

                {isSuspended ? (
                    <div className="superadmin-admin-detail-action-block">
                        <p>Bu hesap şu anda askıda. Kullanıcı giriş yapamaz.</p>
                        <button
                            type="button"
                            className="superadmin-admin-detail-btn superadmin-admin-detail-btn--primary"
                            onClick={handleUnsuspend}
                            disabled={actionLoading}
                        >
                            {actionLoading ? 'İşleniyor...' : 'Askıdan Kaldır'}
                        </button>
                    </div>
                ) : (
                    <div className="superadmin-admin-detail-action-block">
                        <p>
                            <strong>{user.name}</strong> hesabını askıya aldığınızda giriş yapamaz.
                            Aşağıdaki mesaj, giriş denemesinde kullanıcıya gösterilir.
                        </p>
                        <label className="superadmin-admin-detail-label" htmlFor="user-suspension-reason">
                            Kullanıcıya Gösterilecek Mesaj
                        </label>
                        <textarea
                            id="user-suspension-reason"
                            className="superadmin-admin-detail-textarea"
                            rows={5}
                            value={suspensionReason}
                            onChange={(e) => setSuspensionReason(e.target.value)}
                            placeholder="Örn: Hesabınız inceleme nedeniyle geçici olarak askıya alınmıştır."
                        />
                        <button
                            type="button"
                            className="superadmin-admin-detail-btn superadmin-admin-detail-btn--danger"
                            onClick={handleSuspend}
                            disabled={actionLoading || !suspensionReason.trim()}
                        >
                            {actionLoading ? 'Askıya Alınıyor...' : 'Askıya Al'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
