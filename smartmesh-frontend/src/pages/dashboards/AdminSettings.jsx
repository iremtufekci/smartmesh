import { useState } from 'react';
import './AdminSettings.css';

const NOTIFICATION_ROWS = [
    { id: 'reports', label: 'Yeni Raporlar', email: true, sms: false, push: true },
    { id: 'tasks', label: 'Görev Atamaları', email: true, sms: true, push: true },
    { id: 'updates', label: 'Sistem Güncellemeleri', email: true, sms: false, push: false },
];

export default function AdminSettings() {
    const [theme, setTheme] = useState('light');
    const [notifications, setNotifications] = useState(NOTIFICATION_ROWS);
    const [profanityFilter, setProfanityFilter] = useState(true);
    const [aiDrafts, setAiDrafts] = useState(false);

    const toggleNotification = (rowId, channel) => {
        setNotifications((prev) =>
            prev.map((row) =>
                row.id === rowId ? { ...row, [channel]: !row[channel] } : row
            )
        );
    };

    return (
        <div className="admin-settings">
            <div className="settings-page-header">
                <div>
                    <h1>Genel Uygulama Ayarları</h1>
                    <p>
                        Kullanıcı profili, bildirim tercihleri ve bölgesel uygulama
                        parametrelerinin yönetimi.
                    </p>
                </div>
                <div className="settings-meta">
                    <span className="settings-id">SET-9942</span>
                    <span className="settings-hash">KONFİGÜRASYON HASH: 0X82F..4A</span>
                </div>
            </div>

            <div className="settings-grid">
                <div className="settings-card">
                    <div className="settings-card-header">
                        <h3><span className="card-dot"></span> Profil & Hesap</h3>
                        <span className="card-icon">👤</span>
                    </div>
                    <div className="profile-section">
                        <div className="profile-avatar-wrap">
                            <div className="profile-avatar">AY</div>
                            <button type="button" className="avatar-edit-btn" aria-label="Fotoğrafı düzenle">✎</button>
                        </div>
                        <div className="profile-fields">
                            <div className="field-row">
                                <div className="field-group">
                                    <label>Ad Soyad</label>
                                    <input type="text" defaultValue="Ahmet Yılmaz" />
                                </div>
                                <div className="field-group">
                                    <label>E-posta Adresi</label>
                                    <input type="email" defaultValue="ahmet.yilmaz@smartmesh" />
                                </div>
                            </div>
                            <div className="field-row">
                                <div className="field-group">
                                    <label>Telefon</label>
                                    <input type="text" defaultValue="+90 555 000 00 00" />
                                </div>
                                <div className="field-group">
                                    <label>Admin Rolü</label>
                                    <div className="readonly-field">Kıdemli Sistem Yöneticisi</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="settings-card">
                    <div className="settings-card-header">
                        <h3><span className="card-dot"></span> Bölgesel Odak</h3>
                        <span className="card-icon">📍</span>
                    </div>
                    <div className="field-group">
                        <label>Sorumlu İlçe / Bölge</label>
                        <select defaultValue="yenimahalle">
                            <option value="yenimahalle">Yenimahalle</option>
                            <option value="cankaya">Çankaya</option>
                            <option value="kecioren">Keçiören</option>
                            <option value="mamak">Mamak</option>
                        </select>
                    </div>
                    <p className="field-hint">
                        Seçilen bölge, dashboard üzerindeki varsayılan harita görünümünü ve
                        rapor filtrelerini belirler.
                    </p>
                </div>

                <div className="settings-card">
                    <div className="settings-card-header">
                        <h3><span className="card-dot"></span> Bildirimler</h3>
                        <span className="card-icon">🔔</span>
                    </div>
                    <div className="notifications-grid">
                        <div className="notif-header-row">
                            <span></span>
                            <span>E-POSTA</span>
                            <span>SMS</span>
                            <span>PUSH</span>
                        </div>
                        {notifications.map((row) => (
                            <div key={row.id} className="notif-row">
                                <span className="notif-label">{row.label}</span>
                                {['email', 'sms', 'push'].map((channel) => (
                                    <label key={channel} className="notif-check">
                                        <input
                                            type="checkbox"
                                            checked={row[channel]}
                                            onChange={() => toggleNotification(row.id, channel)}
                                        />
                                        <span className="check-box"></span>
                                    </label>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="settings-card">
                    <div className="settings-card-header">
                        <h3><span className="card-dot"></span> Görünüm & İçerik</h3>
                        <span className="card-icon">🎨</span>
                    </div>
                    <div className="appearance-grid">
                        <div className="appearance-col">
                            <div className="field-group">
                                <label>Uygulama Dili</label>
                                <select defaultValue="tr">
                                    <option value="tr">Türkçe (TR)</option>
                                    <option value="en">English (EN)</option>
                                </select>
                            </div>
                            <div className="field-group">
                                <label>Tema Modu</label>
                                <div className="theme-toggle">
                                    <button
                                        type="button"
                                        className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                                        onClick={() => setTheme('light')}
                                    >
                                        AÇIK
                                    </button>
                                    <button
                                        type="button"
                                        className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                                        onClick={() => setTheme('dark')}
                                    >
                                        KOYU
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="appearance-col">
                            <div className="field-group">
                                <label>İçerik Moderasyonu</label>
                                <label className="checkbox-row">
                                    <input
                                        type="checkbox"
                                        checked={profanityFilter}
                                        onChange={(e) => setProfanityFilter(e.target.checked)}
                                    />
                                    Otomatik Küfür Filtresi
                                </label>
                                <label className="checkbox-row">
                                    <input
                                        type="checkbox"
                                        checked={aiDrafts}
                                        onChange={(e) => setAiDrafts(e.target.checked)}
                                    />
                                    Yapay Zeka Yanıt Taslakları
                                </label>
                            </div>
                            <div className="field-group">
                                <label>Varsayılan Yanıt Şablonu</label>
                                <select defaultValue="thanks">
                                    <option value="thanks">Standart Teşekkür</option>
                                    <option value="received">Bildirim Alındı</option>
                                    <option value="progress">İşlem Devam Ediyor</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="settings-actions">
                <button type="button" className="settings-btn settings-btn--outline">
                    Varsayılana Dön
                </button>
                <button type="button" className="settings-btn settings-btn--primary">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                        <polyline points="17 21 17 13 7 13 7 21" />
                        <polyline points="7 3 7 8 15 8" />
                    </svg>
                    Değişiklikleri Kaydet
                </button>
            </div>
        </div>
    );
}
