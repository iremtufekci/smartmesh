import './StatCard.css';

export default function StatCard({ label, value, variant = 'default' }) {
    return (
        <div className={`stat-card stat-card--${variant}`}>
            <span className="stat-label">{label}</span>
            <h2>{value}</h2>
        </div>
    );
}
