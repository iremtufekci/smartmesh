import { useState } from 'react';
import './AdminReports.css';

const REPORTS = [
    {
        id: 'W-METRO-042',
        title: 'Water Main Burst',
        dot: 'red',
        location: '42nd St & Lex, Central Metro',
        urgency: 'CRITICAL',
        urgencyVariant: 'critical',
        reported: '12 Mins Ago',
        assigned: ['JD', 'SK'],
        statusNote: null,
        actionType: 'link',
    },
    {
        id: 'E-IND-901',
        title: 'Substation Overload',
        dot: 'blue',
        location: 'Terminal 3, Industrial North',
        urgency: 'MEDIUM',
        urgencyVariant: 'medium',
        reported: '45 Mins Ago',
        assigned: null,
        statusNote: 'Unassigned',
        actionType: 'button',
    },
    {
        id: 'P-HARB-21',
        title: 'Pothole Repair',
        dot: 'gray',
        location: 'Quay 7, Harbor View',
        urgency: 'LOW',
        urgencyVariant: 'low',
        reported: '2 Hours Ago',
        assigned: null,
        statusNote: 'Scheduled for 08/24',
        actionType: 'link',
    },
];

const STAFF = [
    { id: 1, initials: 'MC', name: 'Marcus Chen', role: 'Lead Engineer', status: 'AVAILABLE', distance: '0.4 km away' },
    { id: 2, initials: 'SJ', name: 'Sarah Jenkins', role: 'Hydraulics Spec.', status: 'AVAILABLE', distance: '1.2 km away' },
    { id: 3, initials: 'AJ', name: 'Alex Johnson', role: 'Field Tech', status: 'BUSY', distance: 'ETA: 45m' },
    { id: 4, initials: 'DM', name: 'David Miller', role: 'Infrastructure', status: 'AVAILABLE', distance: '2.8 km away' },
];

export default function AdminReports() {
    const [selectedReport, setSelectedReport] = useState(REPORTS[0]);
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [panelOpen, setPanelOpen] = useState(true);

    const handleAssignClick = (report) => {
        setSelectedReport(report);
        setSelectedStaff(null);
        setPanelOpen(true);
    };

    return (
        <div className="admin-reports">
            <div className="reports-page-header">
                <div className="reports-title-row">
                    <h1>Active Reports</h1>
                    <nav className="reports-role-tabs" aria-label="Rapor görünümü">
                        <span>Citizens</span>
                        <span>Staff</span>
                        <span className="active">Admin</span>
                    </nav>
                </div>
                <div className="reports-header-actions">
                    <div className="reports-search">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.3-4.3" />
                        </svg>
                        <input type="text" placeholder="Search by ID or District..." aria-label="Search by ID or District" />
                    </div>
                    <button type="button" className="reports-bell-btn" aria-label="Bildirimler">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className={`reports-layout ${panelOpen ? 'panel-open' : ''}`}>
                <div className="reports-main">
                    <div className="reports-filters">
                        <div className="filter-group">
                            <label>Category</label>
                            <select defaultValue="all">
                                <option value="all">All Assets</option>
                                <option value="water">Water</option>
                                <option value="electric">Electric</option>
                                <option value="road">Road</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Urgency</label>
                            <select defaultValue="any">
                                <option value="any">Any</option>
                                <option value="critical">Critical</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>District</label>
                            <select defaultValue="all">
                                <option value="all">All Districts</option>
                                <option value="central">Central Metro</option>
                                <option value="north">Industrial North</option>
                                <option value="harbor">Harbor View</option>
                            </select>
                        </div>
                        <div className="reports-active-badge">14 Reports Active</div>
                    </div>

                    <div className="reports-list">
                        {REPORTS.map((report) => (
                            <article
                                key={report.id}
                                className={`report-card ${selectedReport.id === report.id ? 'selected' : ''}`}
                            >
                                <div className="report-card-header">
                                    <div className="report-title-row">
                                        <span className={`report-dot ${report.dot}`}></span>
                                        <h3>{report.title}</h3>
                                    </div>
                                    <span className="report-id">{report.id}</span>
                                </div>

                                <div className="report-card-body">
                                    <div className="report-field">
                                        <span className="field-label">LOCATION</span>
                                        <p>{report.location}</p>
                                    </div>
                                    <div className="report-field">
                                        <span className="field-label">URGENCY</span>
                                        <span className={`urgency-badge ${report.urgencyVariant}`}>
                                            {report.urgencyVariant === 'critical' && '⚠ '}
                                            {report.urgencyVariant === 'medium' && 'ⓘ '}
                                            {report.urgencyVariant === 'low' && '⚙ '}
                                            {report.urgency}
                                        </span>
                                    </div>
                                    <div className="report-field">
                                        <span className="field-label">REPORTED</span>
                                        <p>{report.reported}</p>
                                    </div>
                                </div>

                                <div className="report-card-footer">
                                    <div className="report-footer-left">
                                        {report.assigned ? (
                                            <div className="assigned-avatars">
                                                {report.assigned.map((initial) => (
                                                    <span key={initial} className="staff-avatar-sm">{initial}</span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="status-note">{report.statusNote}</span>
                                        )}
                                    </div>
                                    {report.actionType === 'button' ? (
                                        <button
                                            type="button"
                                            className="assign-btn assign-btn--solid"
                                            onClick={() => handleAssignClick(report)}
                                        >
                                            PERSONEL ATA
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            className="assign-btn assign-btn--link"
                                            onClick={() => handleAssignClick(report)}
                                        >
                                            PERSONEL ATA &gt;
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </div>

                {panelOpen && (
                    <aside className="assign-panel">
                        <div className="assign-panel-header">
                            <h2>Assign Personnel</h2>
                            <button
                                type="button"
                                className="panel-close-btn"
                                onClick={() => setPanelOpen(false)}
                                aria-label="Paneli kapat"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="selected-report-box">
                            <span className="selected-report-id">{selectedReport.id}</span>
                            <strong>{selectedReport.title.toUpperCase()}</strong>
                            <p>{selectedReport.location.split(',')[0]}</p>
                        </div>

                        <div className="staff-section-header">
                            <span>AVAILABLE FIELD STAFF</span>
                            <span className="staff-online-badge">8 ONLINE</span>
                        </div>

                        <div className="staff-list">
                            {STAFF.map((person) => (
                                <button
                                    key={person.id}
                                    type="button"
                                    className={`staff-item ${selectedStaff?.id === person.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedStaff(person)}
                                >
                                    <span className="staff-avatar">{person.initials}</span>
                                    <div className="staff-info">
                                        <strong>{person.name}</strong>
                                        <span>{person.role}</span>
                                    </div>
                                    <div className="staff-status-col">
                                        <span className={`staff-status ${person.status.toLowerCase()}`}>
                                            {person.status}
                                        </span>
                                        <small>{person.distance}</small>
                                    </div>
                                </button>
                            ))}
                        </div>

                        <button type="button" className="send-assignment-btn">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                            </svg>
                            ATA VE GÖNDER (SEND ASSIGNMENT)
                        </button>

                        <p className="system-log">SYSTEM LOG: AUTHENTICATED AS ROOT_ADMIN</p>
                    </aside>
                )}

                {!panelOpen && (
                    <button
                        type="button"
                        className="open-panel-btn"
                        onClick={() => setPanelOpen(true)}
                    >
                        Personel Ata
                    </button>
                )}
            </div>
        </div>
    );
}
