import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PersonnelSettings.css';

const PROFILE_INFO = [
    { label: 'Email Address', value: 'a.thornton@smartmesh.field' },
    { label: 'Assigned Hub', value: 'North Central Logistics (NC-44)' },
    { label: 'Certifications', value: 'Infrastructure Opt., Safety Compliance v2' },
    { label: 'Emergency Contact', value: '+1 (555) 293-9482' },
];

export default function PersonnelSettings({ userName = 'Alex Thornton' }) {
    const navigate = useNavigate();
    const [offlineMaps, setOfflineMaps] = useState(true);
    const [highPriorityAlerts, setHighPriorityAlerts] = useState(true);
    const [syncFrequency, setSyncFrequency] = useState('5');

    const initials = userName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="personnel-settings">
            <div className="personnel-settings-breadcrumb">
                Settings / Field Personnel <span>(Ayarlar)</span>
            </div>

            <div className="personnel-settings-layout">
                <div className="personnel-settings-main">
                    <div className="personnel-settings-profile-card">
                        <span className="personnel-settings-unit-id">SM-9824-X</span>
                        <div className="personnel-settings-profile-top">
                            <div className="personnel-settings-avatar">{initials}</div>
                            <div>
                                <h2>{userName}</h2>
                                <p>Central District Maintenance</p>
                                <div className="personnel-settings-badges">
                                    <span className="personnel-settings-badge active">ACTIVE DUTY</span>
                                    <span className="personnel-settings-badge level">Level 3 Specialist</span>
                                </div>
                            </div>
                        </div>
                        <div className="personnel-settings-info-grid">
                            {PROFILE_INFO.map((item) => (
                                <div key={item.label} className="personnel-settings-info-item">
                                    <span>{item.label}</span>
                                    <strong>{item.value}</strong>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="personnel-settings-workflow-card">
                        <h3>
                            <span className="personnel-settings-dot" aria-hidden="true" />
                            Operational Workflow
                        </h3>
                        <div className="personnel-settings-workflow-list">
                            <div className="personnel-settings-workflow-row">
                                <div>
                                    <strong>Offline Map Storage</strong>
                                    <span>Download sector maps for offline field access</span>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={offlineMaps}
                                    className={`personnel-settings-toggle ${offlineMaps ? 'on' : ''}`}
                                    onClick={() => setOfflineMaps(!offlineMaps)}
                                >
                                    <span />
                                </button>
                            </div>
                            <div className="personnel-settings-workflow-row">
                                <div>
                                    <strong>Data Sync Frequency</strong>
                                    <span>Automatic background sync interval</span>
                                </div>
                                <select
                                    className="personnel-settings-select"
                                    value={syncFrequency}
                                    onChange={(e) => setSyncFrequency(e.target.value)}
                                >
                                    <option value="5">Every 5 Minutes</option>
                                    <option value="15">Every 15 Minutes</option>
                                    <option value="30">Every 30 Minutes</option>
                                    <option value="60">Every Hour</option>
                                </select>
                            </div>
                            <div className="personnel-settings-workflow-row">
                                <div>
                                    <strong>High-Priority Alerts</strong>
                                    <span>Push notifications for critical incidents</span>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={highPriorityAlerts}
                                    className={`personnel-settings-toggle ${highPriorityAlerts ? 'on' : ''}`}
                                    onClick={() => setHighPriorityAlerts(!highPriorityAlerts)}
                                >
                                    <span />
                                </button>
                            </div>
                        </div>
                        <span className="personnel-settings-watermark">ENGINEERING SYSTEMS</span>
                    </div>
                </div>

                <div className="personnel-settings-side">
                    <div className="personnel-settings-device-card">
                        <div className="personnel-settings-device-header">
                            <h3>DEVICE STATUS</h3>
                            <span>v4.8.2-stable</span>
                        </div>
                        <div className="personnel-settings-metric">
                            <div className="personnel-settings-metric-top">
                                <span>Battery Level</span>
                                <strong>88%</strong>
                            </div>
                            <div className="personnel-settings-battery">
                                <div style={{ width: '88%' }} />
                            </div>
                        </div>
                        <div className="personnel-settings-metric">
                            <span className="personnel-settings-metric-label">GPS Accuracy</span>
                            <strong className="personnel-settings-metric-value">&lt; 0.5m</strong>
                            <em>RTK Fixed (Precision)</em>
                        </div>
                        <div className="personnel-settings-metric">
                            <span className="personnel-settings-metric-label">Connectivity</span>
                            <div className="personnel-settings-connectivity">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                                    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                                    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                                    <circle cx="12" cy="20" r="1" />
                                </svg>
                                <div>
                                    <strong>-62 dBm</strong>
                                    <em>5G Private Network</em>
                                </div>
                            </div>
                        </div>
                        <button type="button" className="personnel-settings-diagnostic-btn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                            </svg>
                            RUN DEVICE DIAGNOSTIC
                        </button>
                    </div>

                    <div className="personnel-settings-zone-card">
                        <div className="personnel-settings-zone-map" aria-hidden="true" />
                        <div className="personnel-settings-zone-overlay">
                            <span>ACTIVE ZONE</span>
                            <strong>North Hub — Sector 7G</strong>
                        </div>
                    </div>

                    <button type="button" className="personnel-settings-link-card">
                        <span className="personnel-settings-link-icon">?</span>
                        <span>Technical Support</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="personnel-settings-link-card personnel-settings-link-card--danger"
                        onClick={() => navigate('/login')}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Logout from Session</span>
                    </button>
                </div>
            </div>

            <footer className="personnel-settings-footer">
                <span>SmartMesh Field OS v24.11.0 | Build 99824</span>
                <div>
                    <button type="button">Privacy Protocol</button>
                    <button type="button">Compliance Docs</button>
                </div>
            </footer>
        </div>
    );
}
