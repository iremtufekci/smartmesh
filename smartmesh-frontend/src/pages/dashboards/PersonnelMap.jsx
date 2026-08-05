import { useState } from 'react';
import './PersonnelMap.css';

const TASK_PANEL = [
    {
        id: 'SM-9824-X',
        title: 'Water Main Inspection',
        location: 'Sector 7-B · 240m away',
        tag: 'ASSIGNED',
        tagVariant: 'assigned',
        due: '14:00 Due',
        critical: false,
    },
    {
        id: 'ISS-4012',
        title: 'Grid Surge Detected',
        location: 'Substation Gamma · 1.2km',
        tag: 'CRITICAL',
        tagVariant: 'critical',
        due: null,
        critical: true,
    },
    {
        id: 'SM-G-115',
        title: 'Gas Valve Maintenance',
        location: 'Valve Hub 4 · 850m',
        tag: 'PENDING',
        tagVariant: 'pending',
        due: null,
        critical: false,
    },
];

const MAP_PINS = [
    { id: 'SM-W-802', label: 'SM-W-802', type: 'water', top: '42%', left: '58%' },
    { id: 'SM-G-115', label: 'SM-G-115', type: 'vault', top: '55%', left: '38%' },
    { id: 'URGENT', label: 'URGENT', type: 'critical', top: '48%', left: '52%' },
];

const TABS = ['Active', 'Queue', 'History'];

export default function PersonnelMap() {
    const [activeTab, setActiveTab] = useState('Active');

    return (
        <div className="personnel-map-view">
            <aside className="personnel-map-panel">
                <div className="personnel-map-panel-header">
                    <span className="personnel-map-panel-label">LIVE OPERATIONS</span>
                    <h2>Field Awareness</h2>
                </div>

                <div className="personnel-map-tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            className={`personnel-map-tab ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="personnel-map-task-list">
                    {TASK_PANEL.map((task) => (
                        <div
                            key={task.id}
                            className={`personnel-map-task-card ${task.critical ? 'critical' : ''}`}
                        >
                            <div className="personnel-map-task-top">
                                {task.critical && <span className="personnel-map-task-dot" aria-hidden="true" />}
                                <span className="personnel-map-task-id">ID: {task.id}</span>
                                <span className={`personnel-map-task-tag ${task.tagVariant}`}>{task.tag}</span>
                            </div>
                            <h3>{task.title}</h3>
                            <p>{task.location}</p>
                            {task.critical ? (
                                <button type="button" className="personnel-map-respond-btn">
                                    Respond Now
                                </button>
                            ) : (
                                <div className="personnel-map-task-footer">
                                    {task.due && (
                                        <span className="personnel-map-due">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="12" cy="12" r="10" />
                                                <polyline points="12 6 12 12 16 14" />
                                            </svg>
                                            {task.due}
                                        </span>
                                    )}
                                    <button type="button" className="personnel-map-arrow-btn" aria-label="Detay">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <button type="button" className="personnel-map-sync-btn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="23 4 23 10 17 10" />
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                    Sync Data
                </button>
            </aside>

            <div className="personnel-map-main">
                <div className="personnel-map-canvas">
                    <img
                        src="https://images.unsplash.com/photo-1528901169437-afd0fa485092?q=80&w=1400&auto=format&fit=crop"
                        alt="Munich field operations map"
                        loading="lazy"
                    />

                    {MAP_PINS.map((pin) => (
                        <div
                            key={pin.id}
                            className={`personnel-map-pin personnel-map-pin--${pin.type}`}
                            style={{ top: pin.top, left: pin.left }}
                        >
                            <div className="personnel-map-pin-marker" aria-hidden="true">
                                {pin.type === 'water' && '💧'}
                                {pin.type === 'vault' && '🔒'}
                                {pin.type === 'critical' && '⚡'}
                            </div>
                            <span className={`personnel-map-pin-label ${pin.type === 'critical' ? 'urgent' : ''}`}>
                                {pin.label}
                            </span>
                        </div>
                    ))}

                    <div className="personnel-map-controls">
                        <div className="personnel-map-zoom">
                            <button type="button" aria-label="Yakınlaştır">+</button>
                            <button type="button" aria-label="Uzaklaştır">−</button>
                            <button type="button" aria-label="Konumum" className="locate">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="3" />
                                    <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
                                </svg>
                            </button>
                        </div>
                        <button type="button" className="personnel-map-satellite-btn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                            </svg>
                            Satellite View
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
