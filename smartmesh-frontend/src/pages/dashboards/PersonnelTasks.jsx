import { useState } from 'react';
import './PersonnelTasks.css';

const TASKS = [
    {
        id: 'TASK-2024-102',
        dot: 'red',
        category: 'Plumbing',
        categoryIcon: 'water',
        location: '42 Industrial Park, Block C',
        priority: 'HIGH',
        dueDate: 'Aug 3, 2026 · 14:00',
        status: 'pending',
        completed: false,
    },
    {
        id: 'TASK-2024-098',
        dot: 'blue',
        category: 'Electrical',
        categoryIcon: 'bolt',
        location: 'Hub #881 - East Grid Line',
        priority: 'MEDIUM',
        dueDate: 'Aug 3, 2026 · 16:30',
        status: 'in_progress',
        completed: false,
    },
    {
        id: 'TASK-2024-091',
        dot: 'gray',
        category: 'Infrastructure',
        categoryIcon: 'infra',
        location: 'Section 4A - North Park',
        priority: 'LOW',
        dueDate: 'Aug 4, 2026 · 09:00',
        status: 'pending',
        completed: false,
    },
    {
        id: 'TASK-2024-085',
        dot: 'green',
        category: 'Fiber Optic',
        categoryIcon: 'fiber',
        location: 'Terminal 3 - Relay Station',
        priority: 'MEDIUM',
        dueDate: 'Aug 2, 2026 · 11:45',
        status: 'completed',
        completed: true,
    },
];

const STATUS_FILTERS = ['ALL', 'PENDING', 'IN PROGRESS', 'COMPLETED'];

const SUMMARY_CARDS = [
    {
        id: 'overdue',
        label: 'OVERDUE TASKS',
        value: '03',
        sub: 'Requires immediate dispatch',
        accent: 'red',
    },
    {
        id: 'active',
        label: 'ACTIVE IN FIELD',
        value: '12',
        sub: 'Personnel active currently',
        accent: 'blue',
    },
    {
        id: 'sync',
        label: 'LAST UPDATED',
        value: '14:02',
        sub: 'Sync: Successful',
        accent: 'navy',
    },
];

function CategoryIcon({ type }) {
    if (type === 'water') {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
        );
    }
    if (type === 'bolt') {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
        );
    }
    if (type === 'fiber') {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12h16M4 12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2M4 12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2" />
            </svg>
        );
    }
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M9 21V9" />
        </svg>
    );
}

export default function PersonnelTasks() {
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [priorityFilter, setPriorityFilter] = useState('all');

    const filteredTasks = TASKS.filter((task) => {
        const statusMatch =
            statusFilter === 'ALL' ||
            (statusFilter === 'PENDING' && task.status === 'pending') ||
            (statusFilter === 'IN PROGRESS' && task.status === 'in_progress') ||
            (statusFilter === 'COMPLETED' && task.status === 'completed');

        const priorityMatch =
            priorityFilter === 'all' ||
            task.priority.toLowerCase() === priorityFilter;

        return statusMatch && priorityMatch;
    });

    return (
        <div className="personnel-tasks">
            <div className="personnel-tasks-header">
                <h1>Tasks</h1>
                <span className="personnel-tasks-field-id">SmartMesh Field · ID: SM-9824-X</span>
            </div>

            <div className="personnel-tasks-toolbar">
                <div className="personnel-tasks-status-filters">
                    {STATUS_FILTERS.map((filter) => (
                        <button
                            key={filter}
                            type="button"
                            className={`personnel-tasks-pill ${statusFilter === filter ? 'active' : ''}`}
                            onClick={() => setStatusFilter(filter)}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
                <div className="personnel-tasks-toolbar-right">
                    <select
                        className="personnel-tasks-priority-select"
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="all">PRIORITY: ALL</option>
                        <option value="high">HIGH</option>
                        <option value="medium">MEDIUM</option>
                        <option value="low">LOW</option>
                    </select>
                    <button type="button" className="personnel-tasks-filter-icon" aria-label="Filtreler">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="4" y1="6" x2="20" y2="6" />
                            <line x1="8" y1="12" x2="16" y2="12" />
                            <line x1="10" y1="18" x2="14" y2="18" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="personnel-tasks-table-card">
                <div className="personnel-tasks-table-wrap">
                    <table className="personnel-tasks-table">
                        <thead>
                            <tr>
                                <th>TASK ID</th>
                                <th>CATEGORY</th>
                                <th>LOCATION</th>
                                <th>PRIORITY</th>
                                <th>DUE DATE</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTasks.map((task) => (
                                <tr key={task.id}>
                                    <td>
                                        <span className={`personnel-tasks-dot ${task.dot}`} aria-hidden="true" />
                                        <span className="personnel-tasks-id">{task.id}</span>
                                    </td>
                                    <td>
                                        <span className="personnel-tasks-category">
                                            <CategoryIcon type={task.categoryIcon} />
                                            {task.category}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="personnel-tasks-location">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                <circle cx="12" cy="10" r="3" />
                                            </svg>
                                            {task.location}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`personnel-tasks-priority ${task.priority.toLowerCase()}`}>
                                            {task.priority}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="personnel-tasks-due">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                                <line x1="16" y1="2" x2="16" y2="6" />
                                                <line x1="8" y1="2" x2="8" y2="6" />
                                                <line x1="3" y1="10" x2="21" y2="10" />
                                            </svg>
                                            {task.dueDate}
                                        </span>
                                    </td>
                                    <td>
                                        {task.completed ? (
                                            <button type="button" className="personnel-tasks-btn personnel-tasks-btn--outline">
                                                REOPEN
                                            </button>
                                        ) : (
                                            <button type="button" className="personnel-tasks-btn personnel-tasks-btn--primary">
                                                VIEW
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="personnel-tasks-pagination">
                    <span>SHOWING <strong>1-4</strong> OF <strong>28</strong> TOTAL RECORDS</span>
                    <div className="personnel-tasks-pages">
                        <button type="button" className="personnel-tasks-page" aria-label="Önceki">‹</button>
                        <button type="button" className="personnel-tasks-page active">1</button>
                        <button type="button" className="personnel-tasks-page">2</button>
                        <button type="button" className="personnel-tasks-page">3</button>
                        <button type="button" className="personnel-tasks-page" aria-label="Sonraki">›</button>
                    </div>
                </div>
            </div>

            <div className="personnel-tasks-summary">
                {SUMMARY_CARDS.map((card) => (
                    <div key={card.id} className={`personnel-tasks-summary-card personnel-tasks-summary-card--${card.accent}`}>
                        <span className="personnel-tasks-summary-label">{card.label}</span>
                        <h2>{card.value}</h2>
                        <p>{card.sub}</p>
                    </div>
                ))}
            </div>

            <button type="button" className="personnel-tasks-fab" aria-label="Yeni görev ekle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" />
                    <line x1="12" y1="11" x2="12" y2="17" />
                    <line x1="9" y1="14" x2="15" y2="14" />
                </svg>
            </button>
        </div>
    );
}
