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

const WORKER_STATUS_LABELS = {
    available: 'Müsait',
    busy: 'Meşgul',
    offline: 'Çevrimdışı',
};

export default function SuperAdminUsers({ onViewUser }) {
    const [activeTab, setActiveTab] = useState('workers');
    const [stats, setStats] = useState({
        workers: { total: 0, online: 0, suspended: 0 },
        citizens: { total: 0, online: 0, suspended: 0 },
    });
    const [workers, setWorkers] = useState([]);
    const [citizens, setCitizens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [promotingId, setPromotingId] = useState(null);
    const [promoteMessage, setPromoteMessage] = useState('');
    const [promoteError, setPromoteError] = useState('');
    const [promoteConfirmUser, setPromoteConfirmUser] = useState(null);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await API.get('/users/managed');
            setStats(
                response.data.stats || {
                    workers: { total: 0, online: 0, suspended: 0 },
                    citizens: { total: 0, online: 0, suspended: 0 },
                }
            );
            setWorkers(response.data.workers || []);
            setCitizens(response.data.citizens || []);
        } catch (err) {
            console.error('Kullanıcı listesi yüklenemedi:', err);
            setError('Kullanıcı bilgileri yüklenirken bir hata oluştu.');
            setWorkers([]);
            setCitizens([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handlePromoteToAdmin = async (user) => {
        setPromotingId(user.id);
        setPromoteMessage('');
        setPromoteError('');
        setPromoteConfirmUser(null);

        try {
            const response = await API.patch(`/users/managed/${user.id}/promote-admin`);
            setPromoteMessage(response.data.mesaj || `${user.name} admin olarak atandı.`);
            await fetchUsers();
        } catch (err) {
            setPromoteError(
                err.response?.data?.error || 'Admin ataması sırasında bir hata oluştu.'
            );
        } finally {
            setPromotingId(null);
        }
    };

    const currentStats = activeTab === 'workers' ? stats.workers : stats.citizens;
    const currentList = activeTab === 'workers' ? workers : citizens;
    const isWorkerTab = activeTab === 'workers';
    const roleLabel = isWorkerTab ? 'saha personeli' : 'vatandaş';

    return (
        <div className="superadmin-admins">
            <div className="superadmin-admins-header">
                <div>
                    <span className="superadmin-admins-badge">Super Admin · Kullanıcı Yönetimi</span>
                    <h1>Personel & Vatandaş Yönetimi</h1>
                    <p>Saha personeli ve vatandaş hesaplarını görüntüleyin, denetleyin ve yönetin.</p>
                </div>
            </div>

            <div className="superadmin-managers-tabs">
                <button
                    type="button"
                    className={`superadmin-managers-tab ${activeTab === 'workers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('workers')}
                >
                    Saha Personeli
                </button>
                <button
                    type="button"
                    className={`superadmin-managers-tab ${activeTab === 'citizens' ? 'active' : ''}`}
                    onClick={() => setActiveTab('citizens')}
                >
                    Vatandaşlar
                </button>
            </div>

            {error && <p className="superadmin-admins-error">{error}</p>}
            {promoteMessage && <p className="superadmin-admins-success">{promoteMessage}</p>}
            {promoteError && <p className="superadmin-admins-error">{promoteError}</p>}

            <div className="superadmin-admins-stats">
                <div className="superadmin-admins-stat superadmin-admins-stat--blue">
                    <div className="superadmin-admins-stat-top">
                        <span>TOPLAM</span>
                        <em>{isWorkerTab ? 'PER-001' : 'VAT-001'}</em>
                    </div>
                    <h2>{loading ? '—' : currentStats.total}</h2>
                    <p>{isWorkerTab ? 'Kayıtlı saha personeli' : 'Kayıtlı vatandaş'}</p>
                </div>
                <div className="superadmin-admins-stat superadmin-admins-stat--green">
                    <div className="superadmin-admins-stat-top">
                        <span>ONLINE</span>
                        <em>{isWorkerTab ? 'PER-002' : 'VAT-002'}</em>
                    </div>
                    <h2>{loading ? '—' : currentStats.online}</h2>
                    <p>Son 30 dk içinde giriş yapan</p>
                </div>
                <div className="superadmin-admins-stat superadmin-admins-stat--red">
                    <div className="superadmin-admins-stat-top">
                        <span>ASKIDA</span>
                        <em>{isWorkerTab ? 'PER-003' : 'VAT-003'}</em>
                    </div>
                    <h2>{loading ? '—' : currentStats.suspended}</h2>
                    <p>Askıya alınmış hesaplar</p>
                </div>
            </div>

            <div className="superadmin-admins-card">
                <div className="superadmin-admins-card-header">
                    <h3>{isWorkerTab ? 'Saha Personeli Hesapları' : 'Vatandaş Hesapları'}</h3>
                    <button type="button" className="superadmin-admins-link" onClick={fetchUsers}>
                        Yenile
                    </button>
                </div>
                <div className="superadmin-admins-table-wrap">
                    {loading ? (
                        <div className="superadmin-admins-empty">Liste yükleniyor...</div>
                    ) : currentList.length === 0 ? (
                        <div className="superadmin-admins-empty">
                            {isWorkerTab ? 'Kayıtlı personel bulunmuyor.' : 'Kayıtlı vatandaş bulunmuyor.'}
                        </div>
                    ) : (
                        <table className="superadmin-admins-table">
                            <thead>
                                <tr>
                                    <th>KULLANICI ID</th>
                                    <th>AD SOYAD</th>
                                    <th>E-POSTA</th>
                                    <th>{isWorkerTab ? 'DURUM / GÖREV' : 'BİLDİRİM'}</th>
                                    <th>HESAP</th>
                                    <th>SON GİRİŞ</th>
                                    <th>ONLINE</th>
                                    <th>İŞLEMLER</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentList.map((user) => {
                                    const isActive = user.accountStatus === 'active';
                                    const idPrefix = isWorkerTab ? 'SM-PER' : 'SM-VAT';

                                    return (
                                        <tr key={user.id}>
                                            <td className="mono">
                                                {idPrefix}-{String(user.id).padStart(3, '0')}
                                            </td>
                                            <td><strong>{user.name}</strong></td>
                                            <td className="muted">{user.email}</td>
                                            <td className="muted">
                                                {isWorkerTab
                                                    ? `${WORKER_STATUS_LABELS[user.workerStatus] || '—'} · ${user.activeTasks || 0} görev`
                                                    : `${user.reportCount || 0} bildirim`}
                                            </td>
                                            <td>
                                                <span className={`superadmin-admins-pill ${isActive ? 'active' : 'suspended'}`}>
                                                    {isActive ? 'AKTİF' : 'ASKIDA'}
                                                </span>
                                            </td>
                                            <td className="muted">{formatDateTime(user.lastLoginAt)}</td>
                                            <td>
                                                <span className={`superadmin-admins-pill ${user.isOnline ? 'active' : 'suspended'}`}>
                                                    {user.isOnline ? 'EVET' : 'HAYIR'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="superadmin-admins-row-actions">
                                                    <button
                                                        type="button"
                                                        className="superadmin-admins-promote-btn"
                                                        onClick={() => setPromoteConfirmUser(user)}
                                                        disabled={promotingId === user.id}
                                                    >
                                                        {promotingId === user.id ? 'Atanıyor...' : 'Admin Olarak Ata'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="superadmin-admins-profile-btn"
                                                        onClick={() => onViewUser(user.id)}
                                                    >
                                                        Profili İncele
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {promoteConfirmUser && (
                <div
                    className="superadmin-promote-modal-backdrop"
                    onClick={() => !promotingId && setPromoteConfirmUser(null)}
                    role="presentation"
                >
                    <div
                        className="superadmin-promote-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="promote-modal-title"
                    >
                        <h3 id="promote-modal-title">Admin Ataması</h3>
                        <p>
                            <strong>{promoteConfirmUser.name}</strong> ({roleLabel}) kullanıcısını
                            belediye admini olarak atamak istiyor musunuz?
                        </p>
                        <p className="superadmin-promote-modal-note">
                            Bu işlemden sonra kullanıcı admin paneline erişebilir ve personel/vatandaş
                            listesinden kaldırılır.
                        </p>
                        <div className="superadmin-promote-modal-actions">
                            <button
                                type="button"
                                className="superadmin-promote-modal-btn superadmin-promote-modal-btn--cancel"
                                onClick={() => setPromoteConfirmUser(null)}
                                disabled={Boolean(promotingId)}
                            >
                                İptal
                            </button>
                            <button
                                type="button"
                                className="superadmin-promote-modal-btn superadmin-promote-modal-btn--confirm"
                                onClick={() => handlePromoteToAdmin(promoteConfirmUser)}
                                disabled={Boolean(promotingId)}
                            >
                                {promotingId ? 'Atanıyor...' : 'Admin Olarak Ata'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
