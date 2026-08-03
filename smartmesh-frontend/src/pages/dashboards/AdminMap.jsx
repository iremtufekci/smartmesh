import './AdminMap.css';

export default function AdminMap() {
    return (
        <div className="admin-map-page">
            <div className="admin-map-canvas">
                <div className="map-grid-bg" aria-hidden="true"></div>

                <svg className="map-path-svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="4" result="blur" />
                            <feMerge>
                                <feMergeNode in="blur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>
                    <path
                        d="M 120 520 L 120 380 L 420 380 L 420 220 L 680 220 L 680 180"
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#glow)"
                        className="map-glow-path"
                    />
                </svg>

                <div className="map-marker map-marker--start" style={{ left: '10%', bottom: '12%' }} aria-hidden="true">
                    <span className="marker-dot"></span>
                </div>

                <div className="map-marker map-marker--critical" style={{ left: '66%', top: '26%' }} aria-hidden="true">
                    <span className="marker-icon">⚡</span>
                </div>

                <div className="map-marker map-marker--water" style={{ left: '78%', bottom: '28%' }} aria-hidden="true">
                    <span className="marker-icon">💧</span>
                </div>

                <div className="map-overlay map-controls">
                    <span className="overlay-label">MAP CONTROLS</span>
                    <div className="control-buttons">
                        <button type="button" className="map-control-btn" aria-label="Layers">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                            </svg>
                        </button>
                        <button type="button" className="map-control-btn" aria-label="Konum">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                            </svg>
                        </button>
                        <button type="button" className="map-control-btn" aria-label="Ağ durumu">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                                <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                                <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                                <circle cx="12" cy="20" r="1" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="map-overlay map-alert">
                    <span className="alert-icon">⚠</span>
                    <p>
                        <strong>SYSTEM ALERT:</strong> Critical outage detected in Sector 4
                    </p>
                </div>

                <div className="map-overlay asset-card">
                    <div className="asset-card-header">
                        <div className="asset-id-row">
                            <span className="asset-status-dot"></span>
                            <span className="asset-id">EL-8402</span>
                        </div>
                        <span className="asset-distance">DISTANCE 450m</span>
                    </div>

                    <div className="asset-title-row">
                        <div className="asset-tools-badge" aria-hidden="true">🛠</div>
                        <h3>High Voltage Link Failure</h3>
                    </div>

                    <div className="asset-details">
                        <div className="asset-detail-row">
                            <span className="detail-label">Category:</span>
                            <span>Urgent Electricity</span>
                        </div>
                        <div className="asset-detail-row">
                            <span className="detail-label">Reported:</span>
                            <span>12 mins ago</span>
                        </div>
                        <div className="asset-detail-row">
                            <span className="detail-label">Asset Status:</span>
                            <span className="offline-badge">OFFLINE</span>
                        </div>
                    </div>

                    <div className="asset-actions">
                        <button type="button" className="navigate-btn">NAVIGATE</button>
                        <button type="button" className="more-btn" aria-label="Daha fazla seçenek">⋮</button>
                    </div>
                </div>
            </div>

            <footer className="admin-map-footer">
                <p>© 2024 SmartMesh Municipal Infrastructure</p>
                <div className="admin-map-footer-links">
                    <a href="#municipal">Municipal Services</a>
                    <a href="#help">Help</a>
                    <a href="#privacy">Privacy</a>
                </div>
            </footer>
        </div>
    );
}
