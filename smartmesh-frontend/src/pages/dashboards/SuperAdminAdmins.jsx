import './SuperAdminAdmins.css';

const ADMIN_ACCOUNTS = [
    {
        id: 'BL-ADM-001',
        name: 'Ahmet Yılmaz',
        district: 'Kadıköy',
        status: 'ACTIVE',
        lastLogin: '31.07.2026 14:22',
        reports: 124,
    },
    {
        id: 'BL-ADM-002',
        name: 'Elif Demir',
        district: 'Beşiktaş',
        status: 'ACTIVE',
        lastLogin: '31.07.2026 11:05',
        reports: 86,
    },
    {
        id: 'BL-ADM-003',
        name: 'Mehmet Kaya',
        district: 'Üsküdar',
        status: 'SUSPENDED',
        lastLogin: '28.07.2026 09:18',
        reports: 42,
    },
];

export default function SuperAdminAdmins() {
    return (
        <div className="superadmin-admins">
            <div className="superadmin-admins-header">
                <div>
                    <span className="superadmin-admins-badge">Super Admin · ID: SM-9921-X</span>
                    <h1>Yönetici Yönetimi</h1>
                    <p>Belediye admin hesaplarını oluşturun, yetkilendirin ve denetleyin.</p>
                </div>
                <div className="superadmin-admins-actions">
                    <button type="button" className="superadmin-admins-btn superadmin-admins-btn--outline">
                        Export List
                    </button>
                    <button type="button" className="superadmin-admins-btn superadmin-admins-btn--primary">
                        + Yeni Admin Oluştur
                    </button>
                </div>
            </div>

            <div className="superadmin-admins-stats">
                <div className="superadmin-admins-stat superadmin-admins-stat--blue">
                    <div className="superadmin-admins-stat-top">
                        <span>TOPLAM ADMIN</span>
                        <em>ADM-001</em>
                    </div>
                    <h2>12</h2>
                    <p>Aktif hesaplar</p>
                </div>
                <div className="superadmin-admins-stat superadmin-admins-stat--green">
                    <div className="superadmin-admins-stat-top">
                        <span>ONLINE</span>
                        <em>ADM-002</em>
                    </div>
                    <h2>8</h2>
                    <p>Şu an oturumda</p>
                </div>
                <div className="superadmin-admins-stat superadmin-admins-stat--red">
                    <div className="superadmin-admins-stat-top">
                        <span>ASKIDA</span>
                        <em>ADM-003</em>
                    </div>
                    <h2>1</h2>
                    <p>İnceleme bekliyor</p>
                </div>
            </div>

            <div className="superadmin-admins-card">
                <div className="superadmin-admins-card-header">
                    <h3>Belediye Admin Hesapları</h3>
                    <button type="button" className="superadmin-admins-link">Tümünü Gör</button>
                </div>
                <div className="superadmin-admins-table-wrap">
                    <table className="superadmin-admins-table">
                        <thead>
                            <tr>
                                <th>ADMIN ID</th>
                                <th>AD SOYAD</th>
                                <th>İLÇE</th>
                                <th>DURUM</th>
                                <th>SON GİRİŞ</th>
                                <th>RAPOR</th>
                                <th>İŞLEMLER</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ADMIN_ACCOUNTS.map((admin) => (
                                <tr key={admin.id}>
                                    <td className="mono">{admin.id}</td>
                                    <td><strong>{admin.name}</strong></td>
                                    <td className="muted">{admin.district}</td>
                                    <td>
                                        <span className={`superadmin-admins-pill ${admin.status === 'ACTIVE' ? 'active' : 'suspended'}`}>
                                            {admin.status}
                                        </span>
                                    </td>
                                    <td className="muted">{admin.lastLogin}</td>
                                    <td className="mono">{admin.reports}</td>
                                    <td>
                                        <button type="button" className="superadmin-admins-link">Düzenle</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
