import { useCallback, useEffect, useRef, useState } from 'react';
import API from '../../services/api';
import { usePortalIdentity } from '../../context/PortalIdentityContext';
import './SuperAdminSettings.css';

export default function SuperAdminSettings() {    const {
        logoSrc,
        appTitle: globalAppTitle,
        themeColors: globalThemeColors,
        refreshPortalIdentity,
        setPortalIdentity,
    } = usePortalIdentity();
    const logoInputRef = useRef(null);

    const [syncInterval, setSyncInterval] = useState(5);
    const [latencyThreshold, setLatencyThreshold] = useState('150');
    const [loadBalancing, setLoadBalancing] = useState('round-robin');
    const [dbOptimizationMode, setDbOptimizationMode] = useState('automatic');
    const [clusterHealth, setClusterHealth] = useState({
        mainHubStatus: 'active',
        mainHubLabel: 'AKTİF',
        dbOptimizationLabel: 'OTOMATİK',
    });
    const [architectureLoading, setArchitectureLoading] = useState(true);
    const [architectureError, setArchitectureError] = useState('');
    const [saveLoading, setSaveLoading] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');
    const [saveError, setSaveError] = useState('');

    const [appTitle, setAppTitle] = useState('SmartMesh Municipal Infrast');
    const [themeColors, setThemeColors] = useState(['#1e3a8a', '#2563eb', '#0f172a']);
    const [logoUploadLoading, setLogoUploadLoading] = useState(false);
    const [logoUploadError, setLogoUploadError] = useState('');

    const [logArchivePolicy, setLogArchivePolicy] = useState('KVKK/GDPR');
    const [sensitiveDataMasking, setSensitiveDataMasking] = useState(true);
    const [autoBackupTime, setAutoBackupTime] = useState('04:00');

    useEffect(() => {
        setAppTitle(globalAppTitle);
        setThemeColors(globalThemeColors);
    }, [globalAppTitle, globalThemeColors]);

    const fetchArchitectureSettings = useCallback(async () => {
        setArchitectureLoading(true);
        setArchitectureError('');

        try {
            const [architectureResponse, operationalResponse] = await Promise.all([
                API.get('/system/settings/architecture'),
                API.get('/system/settings/operational'),
            ]);

            const { settings, clusterHealth: health } = architectureResponse.data;
            const compliance = operationalResponse.data.compliance || {};

            setSyncInterval(settings.syncIntervalSeconds);
            setLatencyThreshold(String(settings.latencyThresholdMs));
            setLoadBalancing(settings.loadBalancingStrategy);
            setDbOptimizationMode(settings.dbOptimizationMode);
            setClusterHealth(health);
            setLogArchivePolicy(compliance.logArchivePolicy || 'KVKK/GDPR');
            setSensitiveDataMasking(compliance.sensitiveDataMasking !== false);
            setAutoBackupTime(compliance.autoBackupTime || '04:00');
        } catch (err) {
            console.error('Mimari ayarlar yüklenemedi:', err);
            setArchitectureError('Sistem mimarisi ayarları yüklenirken bir hata oluştu.');
        } finally {
            setArchitectureLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchArchitectureSettings();
    }, [fetchArchitectureSettings]);

    const handleSaveSettings = async () => {
        setSaveLoading(true);
        setSaveMessage('');
        setSaveError('');

        try {
            const [architectureResponse, portalResponse, operationalResponse] = await Promise.all([
                API.patch('/system/settings/architecture', {
                    syncIntervalSeconds: syncInterval,
                    latencyThresholdMs: Number(latencyThreshold),
                    loadBalancingStrategy: loadBalancing,
                    dbOptimizationMode,
                }),
                API.patch('/system/settings/portal', {
                    appTitle,
                    themeColors,
                }),
                API.patch('/system/settings/operational', {
                    logArchivePolicy,
                    sensitiveDataMasking,
                    autoBackupTime,
                }),
            ]);

            const { settings, clusterHealth: health } = architectureResponse.data;

            setSyncInterval(settings.syncIntervalSeconds);
            setLatencyThreshold(String(settings.latencyThresholdMs));
            setLoadBalancing(settings.loadBalancingStrategy);
            setDbOptimizationMode(settings.dbOptimizationMode);
            setClusterHealth(health);

            const compliance = operationalResponse.data.compliance || {};
            if (compliance.logArchivePolicy) setLogArchivePolicy(compliance.logArchivePolicy);
            if (compliance.autoBackupTime) setAutoBackupTime(compliance.autoBackupTime);
            if (compliance.sensitiveDataMasking !== undefined) {
                setSensitiveDataMasking(compliance.sensitiveDataMasking);
            }

            setAppTitle(portalResponse.data.appTitle);
            setThemeColors(portalResponse.data.themeColors);
            setPortalIdentity({
                appTitle: portalResponse.data.appTitle,
                themeColors: portalResponse.data.themeColors,
                logoUrl: portalResponse.data.logoUrl,
            });

            setSaveMessage('Tüm ayarlar kaydedildi.');
        } catch (err) {
            setSaveError(err.response?.data?.error || 'Ayarlar kaydedilirken bir hata oluştu.');
        } finally {
            setSaveLoading(false);
        }
    };

    const handleLogoSelect = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setLogoUploadLoading(true);
        setLogoUploadError('');
        setSaveMessage('');

        try {
            const formData = new FormData();
            formData.append('logo', file);

            const response = await API.post('/system/settings/portal/logo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setPortalIdentity({
                logoUrl: response.data.logoUrl,
                appTitle: response.data.appTitle,
                themeColors: response.data.themeColors,
            });
            await refreshPortalIdentity();
            setSaveMessage(response.data.mesaj || 'Logo güncellendi.');
        } catch (err) {
            setLogoUploadError(err.response?.data?.error || 'Logo yüklenirken bir hata oluştu.');
        } finally {
            setLogoUploadLoading(false);
            event.target.value = '';
        }
    };

    const handleThemeColorChange = (index, color) => {
        setThemeColors((current) =>
            current.map((value, itemIndex) => (itemIndex === index ? color : value))
        );
    };

    const mainHubStatusClass =
        clusterHealth.mainHubStatus === 'active'
            ? 'superadmin-settings-status--active'
            : clusterHealth.mainHubStatus === 'degraded'
              ? 'superadmin-settings-status--degraded'
              : 'superadmin-settings-status--offline';

    return (
        <div className="superadmin-settings">
            <div className="superadmin-settings-header">
                <div>
                    <h1>Süper Admin Ayarları</h1>
                    <p>Altyapı genelinde yüksek seviyeli konfigürasyon merkezi.</p>
                </div>
                <button
                    type="button"
                    className="superadmin-settings-save"
                    onClick={handleSaveSettings}
                    disabled={saveLoading || architectureLoading}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                        <polyline points="17 21 17 13 7 13 7 21" />
                        <polyline points="7 3 7 8 15 8" />
                    </svg>
                    DEĞİŞİKLİKLERİ KAYDET
                </button>
            </div>

            {saveMessage && <p className="superadmin-settings-feedback superadmin-settings-feedback--success">{saveMessage}</p>}
            {saveError && <p className="superadmin-settings-feedback superadmin-settings-feedback--error">{saveError}</p>}

            <div className="superadmin-settings-top-grid superadmin-settings-top-grid--single">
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

                    {architectureError && (
                        <p className="superadmin-settings-feedback superadmin-settings-feedback--error">{architectureError}</p>
                    )}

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
                                        disabled={architectureLoading || saveLoading}
                                    />
                                    <span className="superadmin-settings-value-pill">{syncInterval}sn</span>
                                </div>
                            </label>

                            <label className="superadmin-settings-field">
                                <span>Latency Threshold (Gecikme Eşiği)</span>
                                <div className="superadmin-settings-input-suffix">
                                    <input
                                        type="number"
                                        min="50"
                                        max="5000"
                                        value={latencyThreshold}
                                        onChange={(e) => setLatencyThreshold(e.target.value)}
                                        disabled={architectureLoading || saveLoading}
                                    />
                                    <em>ms</em>
                                </div>
                            </label>
                        </div>

                        <div className="superadmin-settings-cluster">
                            <strong>Küme Sağlık İzleme</strong>
                            {architectureLoading ? (
                                <div className="superadmin-settings-cluster-loading">Durum yükleniyor...</div>
                            ) : (
                                <>
                                    <div className="superadmin-settings-cluster-row">
                                        <span>Main Hub Cluster</span>
                                        <span className={`superadmin-settings-status ${mainHubStatusClass}`}>
                                            <i aria-hidden="true" /> {clusterHealth.mainHubLabel}
                                        </span>
                                    </div>
                                    <label className="superadmin-settings-cluster-row superadmin-settings-cluster-row--select">
                                        <span>Database Optimization</span>
                                        <select
                                            value={dbOptimizationMode}
                                            onChange={(e) => setDbOptimizationMode(e.target.value)}
                                            disabled={saveLoading}
                                        >
                                            <option value="automatic">Otomatik</option>
                                            <option value="manual">Manuel</option>
                                        </select>
                                    </label>
                                    <label className="superadmin-settings-cluster-row superadmin-settings-cluster-row--select">
                                        <span>Load Balancing Strategy</span>
                                        <select
                                            value={loadBalancing}
                                            onChange={(e) => setLoadBalancing(e.target.value)}
                                            disabled={saveLoading}
                                        >
                                            <option value="round-robin">Round Robin</option>
                                            <option value="least-connections">Least Connections</option>
                                            <option value="ip-hash">IP Hash</option>
                                        </select>
                                    </label>
                                </>
                            )}
                        </div>
                    </div>
                </section>
            </div>

            <div className="superadmin-settings-mid-grid">
                <section className="superadmin-settings-card superadmin-settings-card--compact">
                    <div className="superadmin-settings-card-icon superadmin-settings-card-icon--doc" aria-hidden="true">
                        📄
                    </div>
                    <h2>Veri Saklama ve Uyumluluk</h2>
                    <div className="superadmin-settings-kv">
                        <span>Log Arşivleme</span>
                        <span className="superadmin-settings-chip">{logArchivePolicy}</span>
                    </div>
                    <div className="superadmin-settings-kv">
                        <span>Hassas Veri Maskeleme</span>
                        <span className="superadmin-settings-check" aria-hidden="true">
                            {sensitiveDataMasking ? '✓' : '—'}
                        </span>
                    </div>
                    <div className="superadmin-settings-kv">
                        <span>Oto-Yedekleme</span>
                        <strong>Her {autoBackupTime} AM</strong>
                    </div>
                </section>

                <section className="superadmin-settings-card superadmin-settings-card--compact">
                    <div className="superadmin-settings-card-icon superadmin-settings-card-icon--palette" aria-hidden="true">
                        🎨
                    </div>
                    <h2>Portal Kimliği</h2>
                    {logoUploadError && (
                        <p className="superadmin-settings-feedback superadmin-settings-feedback--error">{logoUploadError}</p>
                    )}
                    <div className="superadmin-settings-field">
                        <span>Global Logo</span>
                        <div className="superadmin-settings-logo-row">
                            <img src={logoSrc} alt={`${appTitle} logo`} />
                            <input
                                ref={logoInputRef}
                                type="file"
                                accept="image/*"
                                className="superadmin-settings-logo-input"
                                onChange={handleLogoSelect}
                            />
                            <button
                                type="button"
                                onClick={() => logoInputRef.current?.click()}
                                disabled={logoUploadLoading || saveLoading}
                            >
                                {logoUploadLoading ? 'Yükleniyor...' : 'Görseli Değiştir'}
                            </button>
                        </div>
                    </div>
                    <label className="superadmin-settings-field">
                        <span>Uygulama Başlığı</span>
                        <input
                            type="text"
                            value={appTitle}
                            onChange={(e) => setAppTitle(e.target.value)}
                            disabled={saveLoading}
                        />
                    </label>
                    <div className="superadmin-settings-field">
                        <span>Departman Temaları</span>
                        <div className="superadmin-settings-swatches">
                            {themeColors.map((color, index) => (
                                <label key={`theme-${index}`} className="superadmin-settings-swatch">
                                    <input
                                        type="color"
                                        value={color}
                                        onChange={(e) => handleThemeColorChange(index, e.target.value)}
                                        aria-label={`Tema rengi ${index + 1}`}
                                    />
                                    <span style={{ background: color }} aria-hidden="true" />
                                </label>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
