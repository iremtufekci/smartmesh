import './PersonnelDashboardHome.css';

const TIMELINE = [
    { time: '08:30 AM', title: 'Morning Briefing', status: 'DONE', variant: 'done' },
    { time: '10:15 AM', title: 'Valve Replacement', sub: 'Asset ID: VLV-992', status: 'DONE', variant: 'done' },
    { time: '02:00 PM', title: 'Fiber Hub Inspection', status: 'NEXT', variant: 'next' },
    { time: '04:30 PM', title: 'Daily Report Submission', status: null, variant: 'pending' },
];

export default function PersonnelDashboardHome({ userName = 'Sarah' }) {
    const firstName = userName.split(' ')[0];

    return (
        <div className="personnel-home">
            <div className="personnel-home-status-bar">
                <span className="personnel-home-duty">
                    <i className="duty-dot" aria-hidden="true" />
                    ACTIVE ON DUTY
                </span>
                <span className="personnel-home-field-id">SmartMesh Field · ID: SM-9824-X</span>
            </div>

            <div className="personnel-home-header">
                <div>
                    <span className="personnel-home-label">FIELD OPERATIONS DASHBOARD</span>
                    <h1>Welcome back, {firstName}.</h1>
                    <p>You have 4 tasks scheduled for today. Weather: Clear, 22°C.</p>
                </div>
                <button type="button" className="personnel-home-sync-btn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Sync Reports
                </button>
            </div>

            <div className="personnel-home-stats">
                <div className="personnel-home-stat personnel-home-stat--assigned">
                    <span className="personnel-home-stat-label">ASSIGNED TASKS</span>
                    <h2>08</h2>
                    <p className="trend-up">↑ +2 from yesterday</p>
                </div>
                <div className="personnel-home-stat personnel-home-stat--completed">
                    <span className="personnel-home-stat-label">COMPLETED</span>
                    <h2>03</h2>
                    <div className="personnel-home-progress">
                        <div style={{ width: '37.5%' }} />
                    </div>
                </div>
                <div className="personnel-home-stat personnel-home-stat--priority">
                    <span className="personnel-home-stat-label">HIGH PRIORITY</span>
                    <h2>01</h2>
                    <p className="attention">● Requires Attention</p>
                </div>
            </div>

            <div className="personnel-home-body">
                <div className="personnel-home-map-card">
                    <div className="personnel-home-map-header">
                        <h3>LIVE FIELD MAP</h3>
                        <div className="personnel-home-map-actions">
                            <button type="button" className="personnel-home-map-btn">Relocate</button>
                            <button type="button" className="personnel-home-map-btn">Filters</button>
                        </div>
                    </div>
                    <div className="personnel-home-map">
                        <img
                            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop"
                            alt="Live field map"
                            loading="lazy"
                        />
                        <div className="personnel-home-map-legend">
                            <strong>NEARBY ISSUES</strong>
                            <span><i className="dot red" /> Fault in Hub #881</span>
                            <span><i className="dot yellow" /> Delayed Maintenance</span>
                        </div>
                    </div>
                </div>

                <div className="personnel-home-sidebar">
                    <div className="personnel-home-next-up">
                        <div className="personnel-home-next-top">
                            <span className="personnel-home-next-badge">NEXT UP</span>
                            <span className="personnel-home-eta">ETA: 14:00</span>
                        </div>
                        <h3>Fiber Hub Inspection</h3>
                        <p>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                            Section 4A - North Industrial Park
                        </p>
                        <button type="button" className="personnel-home-directions-btn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polygon points="3 11 22 2 13 21 11 13 3 11" />
                            </svg>
                            Start Directions
                        </button>
                    </div>

                    <div className="personnel-home-timeline-card">
                        <h3>TODAY&apos;S TIMELINE</h3>
                        <ul className="personnel-home-timeline">
                            {TIMELINE.map((item) => (
                                <li key={item.time + item.title} className={`timeline-item timeline-item--${item.variant}`}>
                                    <div className="timeline-marker" aria-hidden="true" />
                                    <div className="timeline-content">
                                        <span className="timeline-time">{item.time}</span>
                                        <strong>{item.title}</strong>
                                        {item.sub && <em>{item.sub}</em>}
                                        {item.status && (
                                            <span className={`timeline-badge ${item.variant}`}>{item.status}</span>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <button type="button" className="personnel-home-fab" aria-label="Yeni görev">+</button>
                    </div>
                </div>
            </div>

            <footer className="personnel-home-footer">
                <div>
                    <span>DEVICE STATUS: <strong className="connected">CONNECTED / ENCRYPTED</strong></span>
                    <span>GPS SIGNAL: <strong className="connected">STABLE (±2m)</strong></span>
                </div>
                <span>© 2024 SM FIELD-OPS-PROTOCOL V4.2</span>
            </footer>
        </div>
    );
}
