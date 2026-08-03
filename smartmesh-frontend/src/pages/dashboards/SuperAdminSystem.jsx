import './SuperAdminSystem.css';

const NODES = [
    { id: 'NODE_A7', name: 'Core Sync Server', status: 'ONLINE', load: 42, region: 'Primary DC' },
    { id: 'NODE_B2', name: 'Auth Gateway', status: 'ONLINE', load: 28, region: 'Primary DC' },
    { id: 'NODE_C9', name: 'Map Cluster', status: 'DEGRADED', load: 78, region: 'Edge Zone 4' },
    { id: 'NODE_D1', name: 'Report Pipeline', status: 'ONLINE', load: 55, region: 'Secondary DC' },
];

export default function SuperAdminSystem() {
    return (
        <div className="superadmin-system">
            <div className="superadmin-system-header">
                <div>
                    <span className="superadmin-system-badge">Super Admin · ID: SM-9921-X</span>
                    <h1>Sistem Yönetimi</h1>
                    <p>Altyapı düğümleri, bakım modu ve platform yapılandırması.</p>
                </div>
                <div className="superadmin-system-actions">
                    <button type="button" className="superadmin-system-btn superadmin-system-btn--danger">
                        Maintenance Mode
                    </button>
                    <button type="button" className="superadmin-system-btn superadmin-system-btn--primary">
                        Sync All Nodes
                    </button>
                </div>
            </div>

            <div className="superadmin-system-stats">
                <div className="superadmin-system-stat superadmin-system-stat--blue">
                    <div className="superadmin-system-stat-top">
                        <span>SYSTEM HEALTH</span>
                        <em>SYS-002</em>
                    </div>
                    <h2>98.2%</h2>
                    <p>Operational</p>
                    <div className="superadmin-system-progress">
                        <div style={{ width: '98.2%' }} />
                    </div>
                </div>
                <div className="superadmin-system-stat superadmin-system-stat--blue">
                    <div className="superadmin-system-stat-top">
                        <span>ACTIVE NODES</span>
                        <em>SYS-005</em>
                    </div>
                    <h2>24</h2>
                    <p>/ 25 total</p>
                </div>
                <div className="superadmin-system-stat superadmin-system-stat--orange">
                    <div className="superadmin-system-stat-top">
                        <span>UPTIME</span>
                        <em>SYS-006</em>
                    </div>
                    <h2>99.97%</h2>
                    <p>30 day avg</p>
                </div>
                <div className="superadmin-system-stat superadmin-system-stat--navy">
                    <div className="superadmin-system-stat-top">
                        <span>TLS VERSION</span>
                        <em>SYS-007</em>
                    </div>
                    <h2>1.3</h2>
                    <p>Enforced</p>
                </div>
            </div>

            <div className="superadmin-system-card">
                <div className="superadmin-system-card-header">
                    <h3>Infrastructure Nodes</h3>
                    <button type="button" className="superadmin-system-link">View All Nodes</button>
                </div>
                <div className="superadmin-system-table-wrap">
                    <table className="superadmin-system-table">
                        <thead>
                            <tr>
                                <th>NODE ID</th>
                                <th>SERVICE</th>
                                <th>REGION</th>
                                <th>STATUS</th>
                                <th>LOAD</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {NODES.map((node) => (
                                <tr key={node.id}>
                                    <td className="mono">{node.id}</td>
                                    <td><strong>{node.name}</strong></td>
                                    <td className="muted">{node.region}</td>
                                    <td>
                                        <span className={`superadmin-system-pill ${node.status === 'ONLINE' ? 'online' : 'degraded'}`}>
                                            {node.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="superadmin-system-load-bar">
                                            <div style={{ width: `${node.load}%` }} />
                                        </div>
                                        <span className="superadmin-system-load-text">{node.load}%</span>
                                    </td>
                                    <td>
                                        <button type="button" className="superadmin-system-icon-btn" aria-label="Ayarlar">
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
