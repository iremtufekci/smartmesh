import { useState } from 'react';
import './SuperAdminLogs.css';

const LOG_ENTRIES = [
    {
        timestamp: '2023-11-24 14:22:15.003',
        module: 'FIELD_OPS',
        level: 'CRITICAL',
        entityId: 'NODE-3392-A',
        description: 'Main grid pressure sensor failure detected in Sector 7. Automated shutdown initiated.',
        critical: true,
    },
    {
        timestamp: '2023-11-24 14:21:58.441',
        module: 'AUTH',
        level: 'ERROR',
        entityId: 'USER-9921-X',
        description: 'Repeated failed login attempt from IP 192.168.44.12 — account temporarily locked.',
    },
    {
        timestamp: '2023-11-24 14:20:33.112',
        module: 'DATABASE',
        level: 'WARN',
        entityId: 'DB-REPLICA-02',
        description: 'Replication lag exceeded threshold (420ms). Failover evaluation scheduled.',
    },
    {
        timestamp: '2023-11-24 14:19:07.887',
        module: 'SYS',
        level: 'INFO',
        entityId: 'CORE-SYNC-01',
        description: 'Scheduled infrastructure sync completed successfully across 24 nodes.',
    },
    {
        timestamp: '2023-11-24 14:17:42.556',
        module: 'FIELD_OPS',
        level: 'INFO',
        entityId: 'UNIT-12',
        description: 'Maintenance dispatch acknowledged. ETA 18 minutes to Zone 4 South.',
    },
    {
        timestamp: '2023-11-24 14:16:01.203',
        module: 'AUTH',
        level: 'INFO',
        entityId: 'USER-4402-A',
        description: 'Admin session established. Role: Belediye Admin. District: Kadıköy.',
    },
    {
        timestamp: '2023-11-24 14:14:28.991',
        module: 'DATABASE',
        level: 'ERROR',
        entityId: 'DB-PRIMARY-01',
        description: 'Query timeout on report aggregation pipeline. Retry attempt 2 of 3 initiated.',
    },
    {
        timestamp: '2023-11-24 14:12:55.774',
        module: 'SYS',
        level: 'WARN',
        entityId: 'NODE-C9',
        description: 'Map cluster load at 78%. Auto-scaling policy evaluation triggered.',
    },
];

const SUMMARY_CARDS = [
    { id: 'error-rate', label: 'Error Rate', value: '2.4%', sub: 'Last 24 hours', icon: 'chart' },
    { id: 'critical', label: 'Critical Events', value: '14', sub: '+4 since last hour', icon: 'alert', variant: 'danger' },
    { id: 'auth', label: 'Auth Failures', value: '23', sub: 'Blocked attempts', icon: 'lock' },
];

const ACTIVE_FILTERS = [
    { id: 'module', label: 'Module: FIELD_OPS' },
    { id: 'severity', label: 'Severity: ERROR, CRITICAL' },
];

export default function SuperAdminLogs() {
    const [liveTail, setLiveTail] = useState(true);

    return (
        <div className="superadmin-logs">
            <div className="superadmin-logs-header">
                <div>
                    <span className="superadmin-logs-tag">
                        <span className="superadmin-logs-tag-dot" aria-hidden="true" />
                        SM-LOG-VIEWER-01
                    </span>
                    <h1>System Logs</h1>
                    <p>
                        Audit trail for infrastructure maintenance, authentication events,
                        and field operation synchronization.
                    </p>
                </div>
                <div className="superadmin-logs-live">
                    <label className="superadmin-logs-toggle-label">
                        <span>Live Tail</span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={liveTail}
                            className={`superadmin-logs-toggle ${liveTail ? 'on' : ''}`}
                            onClick={() => setLiveTail(!liveTail)}
                        >
                            <span className="superadmin-logs-toggle-knob" />
                        </button>
                    </label>
                    <span className="superadmin-logs-realtime">
                        <span className="superadmin-logs-realtime-dot" aria-hidden="true" />
                        Real-time
                    </span>
                </div>
            </div>

            <div className="superadmin-logs-filters">
                <div className="superadmin-logs-filter-grid">
                    <div className="superadmin-logs-field">
                        <label htmlFor="log-date">Date Period</label>
                        <select id="log-date" defaultValue="24h">
                            <option value="24h">Last 24 Hours</option>
                            <option value="7d">Last 7 Days</option>
                            <option value="30d">Last 30 Days</option>
                        </select>
                    </div>
                    <div className="superadmin-logs-field">
                        <label htmlFor="log-module">System Module</label>
                        <select id="log-module" defaultValue="all">
                            <option value="all">All Modules</option>
                            <option value="field_ops">FIELD_OPS</option>
                            <option value="auth">AUTH</option>
                            <option value="database">DATABASE</option>
                            <option value="sys">SYS</option>
                        </select>
                    </div>
                    <div className="superadmin-logs-field">
                        <label htmlFor="log-severity">Severity Level</label>
                        <select id="log-severity" defaultValue="all">
                            <option value="all">All Levels</option>
                            <option value="critical">CRITICAL</option>
                            <option value="error">ERROR</option>
                            <option value="warn">WARN</option>
                            <option value="info">INFO</option>
                        </select>
                    </div>
                    <div className="superadmin-logs-field superadmin-logs-field--search">
                        <label htmlFor="log-keyword">Keyword Search</label>
                        <div className="superadmin-logs-search">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.3-4.3" />
                            </svg>
                            <input id="log-keyword" type="text" placeholder="Search description..." />
                        </div>
                    </div>
                </div>
                <div className="superadmin-logs-active-filters">
                    <div className="superadmin-logs-chips">
                        {ACTIVE_FILTERS.map((chip) => (
                            <span key={chip.id} className="superadmin-logs-chip">
                                {chip.label}
                                <button type="button" aria-label={`Remove ${chip.label}`}>×</button>
                            </span>
                        ))}
                    </div>
                    <button type="button" className="superadmin-logs-clear">Clear all filters</button>
                </div>
            </div>

            <div className="superadmin-logs-table-card">
                <div className="superadmin-logs-table-wrap">
                    <table className="superadmin-logs-table">
                        <thead>
                            <tr>
                                <th>TIMESTAMP</th>
                                <th>MODULE</th>
                                <th>LEVEL</th>
                                <th>ENTITY ID</th>
                                <th>ACTION DESCRIPTION</th>
                            </tr>
                        </thead>
                        <tbody>
                            {LOG_ENTRIES.map((log) => (
                                <tr key={log.timestamp + log.entityId} className={log.critical ? 'critical-row' : ''}>
                                    <td className="mono">{log.timestamp}</td>
                                    <td><span className="superadmin-logs-module">{log.module}</span></td>
                                    <td>
                                        <span className={`superadmin-logs-level ${log.level.toLowerCase()}`}>
                                            {log.level}
                                        </span>
                                    </td>
                                    <td className="mono">{log.entityId}</td>
                                    <td className="superadmin-logs-desc">
                                        {log.critical && <span className="superadmin-logs-warn-icon" aria-hidden="true">⚠</span>}
                                        {log.description}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="superadmin-logs-footer">
                    <span>Showing <strong>50</strong> of <strong>1,249</strong> logs</span>
                    <div className="superadmin-logs-pagination">
                        <button type="button" className="superadmin-logs-page" aria-label="Önceki">‹</button>
                        <button type="button" className="superadmin-logs-page active">1</button>
                        <button type="button" className="superadmin-logs-page">2</button>
                        <button type="button" className="superadmin-logs-page">3</button>
                        <span className="superadmin-logs-ellipsis">…</span>
                        <button type="button" className="superadmin-logs-page">25</button>
                        <button type="button" className="superadmin-logs-page" aria-label="Sonraki">›</button>
                    </div>
                </div>
            </div>

            <div className="superadmin-logs-summary">
                {SUMMARY_CARDS.map((card) => (
                    <div key={card.id} className={`superadmin-logs-summary-card ${card.variant || ''}`}>
                        <div className={`superadmin-logs-summary-icon superadmin-logs-summary-icon--${card.icon}`}>
                            {card.icon === 'chart' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                                </svg>
                            )}
                            {card.icon === 'alert' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                            )}
                            {card.icon === 'lock' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="11" width="18" height="11" rx="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                            )}
                        </div>
                        <div>
                            <span className="superadmin-logs-summary-label">{card.label}</span>
                            <strong className="superadmin-logs-summary-value">{card.value}</strong>
                            <span className="superadmin-logs-summary-sub">{card.sub}</span>
                        </div>
                    </div>
                ))}
                <button type="button" className="superadmin-logs-export" aria-label="Export logs">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
