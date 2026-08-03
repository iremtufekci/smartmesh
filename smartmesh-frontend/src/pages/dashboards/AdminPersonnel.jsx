import { useState } from 'react';
import './AdminPersonnel.css';

const METRICS = [
    { label: 'Total Users', value: '1,248', trend: '+12%', barColor: 'blue', sub: null },
    { label: 'Staff Active', value: '84', trend: null, barColor: 'navy', sub: 'Active / Shift' },
    { label: 'Security Events', value: '3', trend: 'Critical', barColor: 'red', sub: null, trendVariant: 'critical' },
];

const ACCOUNTS = [
    {
        id: 'SM-ADM-9214',
        initials: 'AK',
        name: 'Alex Karadeniz',
        role: 'SUPER ADMIN',
        roleVariant: 'superadmin',
        status: 'ACTIVE',
        permissionsOn: true,
    },
    {
        id: 'SM-STF-0041',
        initials: 'MC',
        name: 'Marcus Chen',
        role: 'FIELD STAFF',
        roleVariant: 'staff',
        status: 'ACTIVE',
        permissionsOn: true,
    },
    {
        id: 'SM-STF-0088',
        initials: 'SJ',
        name: 'Sarah Jenkins',
        role: 'FIELD STAFF',
        roleVariant: 'staff',
        status: 'SUSPENDED',
        permissionsOn: false,
    },
    {
        id: 'SM-CTZ-7722',
        initials: 'EY',
        name: 'Elif Yılmaz',
        role: 'CITIZEN',
        roleVariant: 'citizen',
        status: 'ACTIVE',
        permissionsOn: false,
    },
];

const SECURITY_LOGS = [
    {
        time: '14:02:11',
        title: 'Permission Change: SM-STF-0041',
        desc: 'Admin updated field access for Marcus Chen.',
        variant: 'info',
    },
    {
        time: '13:48:33',
        title: 'Account Suspended: SM-CTZ-7722',
        desc: 'IP: 192.168.1.45 — Suspicious activity detected.',
        variant: 'alert',
    },
    {
        time: '12:00:00',
        title: 'System Backup Completed',
        desc: 'Automated backup finished successfully.',
        variant: 'info',
    },
];

const ROLE_FILTERS = ['All', 'Admin', 'Staff', 'Citizen'];

export default function AdminPersonnel() {
    const [activeFilter, setActiveFilter] = useState('All');

    return (
        <div className="admin-personnel">
            <div className="personnel-page-header">
                <div>
                    <span className="personnel-breadcrumb">User Management System</span>
                    <h1>Super Admin Portal</h1>
                    <p>Manage accounts, define system permissions, and monitor access levels.</p>
                </div>
                <div className="personnel-header-actions">
                    <button type="button" className="personnel-btn personnel-btn--light">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Export Logs
                    </button>
                    <button type="button" className="personnel-btn personnel-btn--primary">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Create Account
                    </button>
                </div>
            </div>

            <div className="personnel-metrics">
                {METRICS.map((metric) => (
                    <div key={metric.label} className="metric-card">
                        <span className="metric-label">{metric.label}</span>
                        <div className="metric-value-row">
                            <h2>{metric.value}</h2>
                            {metric.trend && (
                                <span className={`metric-trend ${metric.trendVariant || ''}`}>
                                    {metric.trend}
                                </span>
                            )}
                        </div>
                        {metric.sub && <span className="metric-sub">{metric.sub}</span>}
                        <div className={`metric-bar metric-bar--${metric.barColor}`}></div>
                    </div>
                ))}
                <div className="metric-card metric-card--add">
                    <span className="add-icon">+</span>
                    <span>Add Metric Widget</span>
                </div>
            </div>

            <div className="accounts-section">
                <div className="accounts-header">
                    <h3>Accounts & Permissions</h3>
                    <div className="accounts-filters">
                        {ROLE_FILTERS.map((filter) => (
                            <button
                                key={filter}
                                type="button"
                                className={`filter-tab ${activeFilter === filter ? 'active' : ''}`}
                                onClick={() => setActiveFilter(filter)}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                    <select className="date-filter" defaultValue="30">
                        <option value="30">Filter: Last 30 Days</option>
                        <option value="7">Last 7 Days</option>
                        <option value="90">Last 90 Days</option>
                    </select>
                </div>

                <div className="accounts-table-wrap">
                    <table className="accounts-table">
                        <thead>
                            <tr>
                                <th>IDENTITY & ID</th>
                                <th>ROLE</th>
                                <th>PERMISSIONS</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ACCOUNTS.map((account) => (
                                <tr key={account.id}>
                                    <td>
                                        <div className="identity-cell">
                                            <span className="user-avatar-cell">{account.initials}</span>
                                            <div>
                                                <strong>{account.name}</strong>
                                                <span className="user-id">{account.id}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`role-badge ${account.roleVariant}`}>
                                            {account.role}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="permissions-cell">
                                            <label className="toggle-switch">
                                                <input type="checkbox" defaultChecked={account.permissionsOn} />
                                                <span className="toggle-slider"></span>
                                            </label>
                                            <span className="perm-label">Yetki Düzenle</span>
                                            <span className="perm-dots">•••</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${account.status.toLowerCase()}`}>
                                            {account.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-icons">
                                            <button type="button" className="icon-btn" aria-label="Düzenle">✎</button>
                                            <button type="button" className="icon-btn" aria-label="Menü">⋮</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="table-pagination">
                    <span>Showing 1-4 of 1,248 records</span>
                    <div className="pagination-controls">
                        <button type="button" className="page-btn">Previous</button>
                        <button type="button" className="page-btn active">1</button>
                        <button type="button" className="page-btn">2</button>
                        <button type="button" className="page-btn">3</button>
                        <button type="button" className="page-btn">Next</button>
                    </div>
                </div>
            </div>

            <div className="personnel-bottom-row">
                <div className="security-log-card">
                    <div className="card-title-row">
                        <h3>Recent Security Log</h3>
                        <button type="button" className="view-link">View Full Audit</button>
                    </div>
                    <div className="security-log-list">
                        {SECURITY_LOGS.map((log, index) => (
                            <div key={index} className={`log-item log-item--${log.variant}`}>
                                <span className="log-time">{log.time}</span>
                                <div>
                                    <strong>{log.title}</strong>
                                    <p>{log.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="permission-logic-card">
                    <h3>Permission Logic</h3>
                    <p className="rbac-desc">
                        Proprietary RBAC (Role-Based Access Control) matrix governing all municipal
                        infrastructure endpoints.
                    </p>
                    <div className="logic-rows">
                        <div className="logic-row">
                            <span>Inheritance</span>
                            <strong>HIERARCHICAL</strong>
                        </div>
                        <div className="logic-row">
                            <span>MFA Status</span>
                            <strong>ENFORCED (ALL)</strong>
                        </div>
                        <div className="logic-row">
                            <span>Token Expiry</span>
                            <strong>12 HOURS</strong>
                        </div>
                    </div>
                    <button type="button" className="recalibrate-btn">RECALIBRATE PERMISSIONS</button>
                </div>
            </div>
        </div>
    );
}
