import { useState } from 'react';
import logoImage from '../../assets/logo.png';
import './SuperAdminSettings.css';

const ACTIVITY_LOGS = [
    {
        id: 1,
        timestamp: '2024-05-20 14:22:01',
        userId: 'ADMIN_094',
        action: 'Update API Policy',
        module: 'Security Gateway',
        status: 'SUCCESS',
    },
    {
        id: 2,
        timestamp: '2024-05-20 13:45:12',
        userId: 'SYSTEM_AUTO',
        action: 'Backup Initiated',
        module: 'Data Core',
        status: 'IN_PROGRESS',
    },
    {
        id: 3,
        timestamp: '2024-05-20 12:10:44',
        userId: 'ROOT_SVC',
        action: 'Node Resync',
        module: 'Infrastructure Mesh',
        status: 'WARN',
    },
];

export default function SuperAdminSettings() {
    const [syncInterval, setSyncInterval] = useState(5);
    const [latencyThreshold, setLatencyThreshold] = useState('150');
    const [loadBalancing, setLoadBalancing] = useState('round-robin');
    const [mfaRequired, setMfaRequired] = useState(true);
    const [sessionTimeout, setSessionTimeout] = useState('15');
    const [appTitle, setAppTitle] = useState('SmartMesh Municipal Infrast');

    return (
        <div className="superadmin-settings">
            <div className="superadmin-settings-header">
                <div>
                    <h1>Süper Admin Ayarları</h1>
                    <p>Altyapı genelinde yüksek seviyeli konfigürasyon merkezi.</p>
                </div>
                <button type="button" className="superadmin-settings-save">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                        <polyline points="17 21 17 13 7 13 7 21" />
                        <polyline points="7 3 7 8 15 8" />
                    </svg>
                    DEĞİŞİKLİKLERİ KAYDET
                </button>
            </div>

            <div className="superadmin-settings-top-grid">
                <section className="superadmin-settings-card superadmin-settings-card--wide">
                    <div className="superadmin-settings-card-head">
                        <div>
                            <h2>Sistem Mimarisi ve Performans</h2>
                            <p>
                                Veri senkronizasyonu, gecikme eşiği ve küme sağlık izleme ayarları.
                            </p>
                        </div>
                        <span className="superadmin-settings-ref">REF_ID: SM-ARCH-001</span>
                    </div>

                    <div className="superadmin-settings-arch-grid">
                        <div className="superadmin-settings-fields">
                            <label className="superadmin-settings-field">
                                <span>Veri Senkronizasyon Aralığı</span>
                                <div className="superadmin-settings-slider-row">
                                    <input
                                        type="range"
                                        min="1"
                                        max="30"
                                        value={syncInterval}
                                        onChange={(e) => setSyncInterval(Number(e.target.value))}
                                    />
                                    <span className="superadmin-settings-value-pill">{syncInterval}sn</span>
                                </div>
                            </label>

                            <label className="superadmin-settings-field">
                                <span>Latency Threshold (Gecikme Eşiği)</span>
                                <div className="superadmin-settings-input-suffix">
                                    <input
                                        type="text"
                                        value={latencyThreshold}
                                        onChange={(e) => setLatencyThreshold(e.target.value)}
                                    />
                                    <em>ms</em>
                                </div>
                            </label>
                        </div>

                        <div className="superadmin-settings-cluster">
                            <strong>Cluster Health Monitoring</strong>
                            <div className="superadmin-settings-cluster-row">
                                <span>Main Hub Cluster</span>
                                <span className="superadmin-settings-status superadmin-settings-status--active">
                                    <i aria-hidden="true" /> AKTİF
                                </span>
                            </div>
                            <div className="superadmin-settings-cluster-row">
                                <span>Database Optimization</span>
                                <span className="superadmin-settings-status superadmin-settings-status--auto">
                                    OTOMATİK
                                </span>
                            </div>
                            <label className="superadmin-settings-cluster-row superadmin-settings-cluster-row--select">
                                <span>Load Balancing Strategy</span>
                                <select
                                    value={loadBalancing}
                                    onChange={(e) => setLoadBalancing(e.target.value)}
                                >
                                    <option value="round-robin">Round Robin</option>
                                    <option value="least-connections">Least Connections</option>
                                    <option value="ip-hash">IP Hash</option>
                                </select>
                            </label>
                        </div>
                    </div>
                </section>

                <section className="superadmin-settings-card superadmin-settings-card--security">
                    <h2>Güvenlik ve Erişim Protokolleri</h2>

                    <div className="superadmin-settings-toggle-row">
                        <div>
                            <strong>MFA Zorunluluğu</strong>
                            <p>Tüm personel hesapları için aktif</p>
                        </div>
                        <button
                            type="button"
                            className={`superadmin-settings-toggle ${mfaRequired ? 'on' : ''}`}
                            onClick={() => setMfaRequired((v) => !v)}
                            aria-pressed={mfaRequired}
                            aria-label="MFA zorunluluğu"
                        >
                            <span className="superadmin-settings-toggle-knob" />
                        </button>
                    </div>

                    <label className="superadmin-settings-field superadmin-settings-field--inline">
                        <span>Oturum Zaman Aşımı</span>
                        <select
                            value={sessionTimeout}
                            onChange={(e) => setSessionTimeout(e.target.value)}
                        >
                            <option value="15">15 Dakika</option>
                            <option value="30">30 Dakika</option>
                            <option value="60">60 Dakika</option>
                        </select>
                    </label>

                    <div className="superadmin-settings-alert">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                        <div>
                            <strong>KRİTİK GÜVENLİK UYARISI</strong>
                            <p>
                                API anahtarı döndürme periyodu 90 günü aşmıştır. Municipal Partner
                                anahtarlarını güncelleyin.
                            </p>
                            <button type="button" className="superadmin-settings-alert-link">
                                ANAHTARLARI YÖNET
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            <div className="superadmin-settings-mid-grid">
                <section className="superadmin-settings-card superadmin-settings-card--compact">
                    <div className="superadmin-settings-card-icon superadmin-settings-card-icon--gear" aria-hidden="true">
                        ⚙
                    </div>
                    <h2>Operasyonel Parametreler</h2>
                    <label className="superadmin-settings-field">
                        <span>AI Kategorizasyon Eşiği</span>
                        <div className="superadmin-settings-threshold">
                            <span>%85 Güvenlik</span>
                            <button type="button" aria-label="Eşiği düzenle">✎</button>
                        </div>
                    </label>
                    <div className="superadmin-settings-field">
                        <span>Acil Durum Tetikleyicileri</span>
                        <div className="superadmin-settings-tags">
                            <span>DEPREM</span>
                            <span>SEL</span>
                            <span>YANGIN</span>
                        </div>
                    </div>
                </section>

                <section className="superadmin-settings-card superadmin-settings-card--compact">
                    <div className="superadmin-settings-card-icon superadmin-settings-card-icon--doc" aria-hidden="true">
                        📄
                    </div>
                    <h2>Veri Saklama ve Uyumluluk</h2>
                    <div className="superadmin-settings-kv">
                        <span>Log Arşivleme</span>
                        <span className="superadmin-settings-chip">KVKK/GDPR</span>
                    </div>
                    <div className="superadmin-settings-kv">
                        <span>Hassas Veri Maskeleme</span>
                        <span className="superadmin-settings-check" aria-hidden="true">✓</span>
                    </div>
                    <div className="superadmin-settings-kv">
                        <span>Oto-Yedekleme</span>
                        <strong>Her 04:00 AM</strong>
                    </div>
                </section>

                <section className="superadmin-settings-card superadmin-settings-card--compact">
                    <div className="superadmin-settings-card-icon superadmin-settings-card-icon--palette" aria-hidden="true">
                        🎨
                    </div>
                    <h2>Portal Kimliği</h2>
                    <div className="superadmin-settings-field">
                        <span>Global Logo</span>
                        <div className="superadmin-settings-logo-row">
                            <img src={logoImage} alt="SmartMesh logo" />
                            <button type="button">Görseli Değiştir</button>
                        </div>
                    </div>
                    <label className="superadmin-settings-field">
                        <span>Uygulama Başlığı</span>
                        <input
                            type="text"
                            value={appTitle}
                            onChange={(e) => setAppTitle(e.target.value)}
                        />
                    </label>
                    <div className="superadmin-settings-field">
                        <span>Departman Temaları</span>
                        <div className="superadmin-settings-swatches">
                            <span style={{ background: '#1e3a8a' }} aria-hidden="true" />
                            <span style={{ background: '#2563eb' }} aria-hidden="true" />
                            <span style={{ background: '#0f172a' }} aria-hidden="true" />
                            <button type="button" aria-label="Tema ekle">+</button>
                        </div>
                    </div>
                </section>
            </div>

            <section className="superadmin-settings-log-card">
                <div className="superadmin-settings-log-header">
                    <h2>Sistem Aktivite Günlüğü</h2>
                    <div className="superadmin-settings-log-actions">
                        <button type="button">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            Rapor Al
                        </button>
                        <button type="button">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                            </svg>
                            Filtrele
                        </button>
                    </div>
                </div>
                <div className="superadmin-settings-table-wrap">
                    <table className="superadmin-settings-table">
                        <thead>
                            <tr>
                                <th>Zaman Damgası</th>
                                <th>Kullanıcı ID</th>
                                <th>Eylem</th>
                                <th>Etkilenen Modül</th>
                                <th>Durum</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ACTIVITY_LOGS.map((log) => (
                                <tr key={log.id}>
                                    <td className="mono">{log.timestamp}</td>
                                    <td className="mono">{log.userId}</td>
                                    <td>{log.action}</td>
                                    <td>{log.module}</td>
                                    <td>
                                        <span className={`superadmin-settings-badge superadmin-settings-badge--${log.status.toLowerCase()}`}>
                                            {log.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
