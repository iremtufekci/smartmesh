import './SuperAdminDashboardHome.css';

const STAT_CARDS = [
    {
        id: 'SYS-001',
        label: 'ACTIVE ALERTS',
        value: '14',
        sub: 'Critical Issues',
        footer: '+4 since last hour',
        footerType: 'trend-up',
        accent: 'red',
    },
    {
        id: 'SYS-002',
        label: 'SYSTEM HEALTH',
        value: '98.2%',
        sub: 'Operational',
        progress: 98.2,
        accent: 'blue',
    },
    {
        id: 'SYS-003',
        label: 'FIELD TEAMS',
        value: '32',
        sub: 'Units Online',
        avatars: true,
        accent: 'blue',
    },
    {
        id: 'SYS-004',
        label: 'PENDING TASKS',
        value: '127',
        sub: 'Backlog',
        footer: '12 Priority 1 escalations',
        accent: 'navy',
    },
];

const TREND_BARS = [
    { week: 'W1', height: 55 },
    { week: 'W2', height: 72 },
    { week: 'W3', height: 48 },
    { week: 'W4', height: 85 },
];

const ACTIVITY_LOGS = [
    { dot: 'green', title: 'Server Sync Successful', meta: 'T-MINUS 02:14 | NODE_A7' },
    { dot: 'red', title: 'Emergency Alert Triggered', meta: 'T-MINUS 08:33 | ZONE_4_SOUTH' },
    { dot: 'blue', title: 'Maintenance Dispatch', meta: 'T-MINUS 14:02 | UNIT_12' },
    { dot: 'blue', title: 'Config Profile Updated', meta: 'T-MINUS 22:41 | CORE_CFG' },
];

const INFRA_ASSETS = [
    {
        id: 'PUMP-V4-992',
        type: 'Water Main',
        location: '42nd St. Conduit',
        status: 'OPTIMAL',
        statusVariant: 'optimal',
        latency: '12ms',
    },
    {
        id: 'GRID-TR-1022',
        type: 'Power Transformer',
        location: 'Substation 04',
        status: 'WARNING',
        statusVariant: 'warning',
        latency: '45ms',
    },
    {
        id: 'NODE-LX-88',
        type: 'Data Repeater',
        location: 'Terminal 3',
        status: 'DISCONNECTED',
        statusVariant: 'disconnected',
        latency: 'N/A',
    },
];

export default function SuperAdminDashboardHome() {
    return (
        <div className="superadmin-home">
            <div className="superadmin-home-header">
                <div>
                    <span className="superadmin-home-badge">Super Admin · ID: SM-9921-X</span>
                    <h1>System Overview</h1>
                    <p>Live monitoring and infrastructure management terminal.</p>
                </div>
                <div className="superadmin-home-actions">
                    <button type="button" className="superadmin-home-btn superadmin-home-btn--danger">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 5L6 9H2v6h4l5 4V5z" />
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        </svg>
                        Broadcast Emergency
                    </button>
                    <button type="button" className="superadmin-home-btn superadmin-home-btn--outline">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                        </svg>
                        Maintenance Mode
                    </button>
                    <button type="button" className="superadmin-home-btn superadmin-home-btn--primary">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Export Master Report
                    </button>
                </div>
            </div>

            <div className="superadmin-home-stats">
                {STAT_CARDS.map((card) => (
                    <div key={card.id} className={`superadmin-home-stat superadmin-home-stat--${card.accent}`}>
                        <div className="superadmin-home-stat-top">
                            <span className="superadmin-home-stat-label">{card.label}</span>
                            <span className="superadmin-home-stat-id">{card.id}</span>
                        </div>
                        <div className="superadmin-home-stat-body">
                            <h2>{card.value}</h2>
                            <span>{card.sub}</span>
                        </div>
                        {card.progress != null && (
                            <div className="superadmin-home-progress">
                                <div style={{ width: `${card.progress}%` }} />
                            </div>
                        )}
                        {card.avatars && (
                            <div className="superadmin-home-avatars">
                                <span>A</span>
                                <span>B</span>
                                <span>C</span>
                                <em>+29</em>
                            </div>
                        )}
                        {card.footer && (
                            <p className={`superadmin-home-stat-footer ${card.footerType || ''}`}>{card.footer}</p>
                        )}
                    </div>
                ))}
            </div>

            <div className="superadmin-home-middle">
                <div className="superadmin-home-card">
                    <div className="superadmin-home-card-header">
                        <h3>Real-Time Cluster Map</h3>
                        <span className="superadmin-home-live">LIVE_FEED: Z-004</span>
                    </div>
                    <div className="superadmin-home-map">
                        <img
                            src="https://images.unsplash.com/photo-1522083165193-072a711d3fe6?q=80&w=1200&auto=format&fit=crop"
                            alt="Real-time cluster map"
                            loading="lazy"
                        />
                        <div className="superadmin-home-marker superadmin-home-marker--critical" aria-hidden="true" />
                        <div className="superadmin-home-marker superadmin-home-marker--dispatch" aria-hidden="true" />
                        <div className="superadmin-home-legend">
                            <span><i className="dot red" /> Critical Failure</span>
                            <span><i className="dot blue" /> Team Dispatch</span>
                        </div>
                    </div>
                </div>

                <div className="superadmin-home-widgets">
                    <div className="superadmin-home-card">
                        <div className="superadmin-home-card-header">
                            <h3>Issue Trends (30D)</h3>
                            <span className="superadmin-home-stat-id">ANL-77B</span>
                        </div>
                        <div className="superadmin-home-chart">
                            {TREND_BARS.map((bar) => (
                                <div key={bar.week} className="superadmin-home-bar-col">
                                    <div className="superadmin-home-bar" style={{ height: `${bar.height}%` }} />
                                    <span>{bar.week}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="superadmin-home-card">
                        <div className="superadmin-home-card-header">
                            <h3>System Activity Logs</h3>
                            <button type="button" className="superadmin-home-refresh" aria-label="Yenile">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="23 4 23 10 17 10" />
                                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                                </svg>
                            </button>
                        </div>
                        <ul className="superadmin-home-activity">
                            {ACTIVITY_LOGS.map((log) => (
                                <li key={log.title}>
                                    <span className={`dot ${log.dot}`} />
                                    <div>
                                        <strong>{log.title}</strong>
                                        <span>{log.meta}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="superadmin-home-card">
                <div className="superadmin-home-card-header">
                    <h3>Active Infrastructure Assets</h3>
                    <button type="button" className="superadmin-home-link">View All Assets</button>
                </div>
                <div className="superadmin-home-table-wrap">
                    <table className="superadmin-home-table">
                        <thead>
                            <tr>
                                <th>ASSET ID</th>
                                <th>TYPE</th>
                                <th>LOCATION</th>
                                <th>STATUS</th>
                                <th>LATENCY</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {INFRA_ASSETS.map((asset) => (
                                <tr key={asset.id}>
                                    <td className="mono">{asset.id}</td>
                                    <td>{asset.type}</td>
                                    <td className="muted">{asset.location}</td>
                                    <td>
                                        <span className={`superadmin-home-pill ${asset.statusVariant}`}>
                                            {asset.status}
                                        </span>
                                    </td>
                                    <td className="mono">{asset.latency}</td>
                                    <td>
                                        <button type="button" className="superadmin-home-icon-btn" aria-label="Ayarlar">
                                            <svg viewBox="0 0 24 24" fill="currentColor">
                                                <circle cx="5" cy="12" r="2" />
                                                <circle cx="12" cy="12" r="2" />
                                                <circle cx="19" cy="12" r="2" />
                                            </svg>
                                        </button>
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
