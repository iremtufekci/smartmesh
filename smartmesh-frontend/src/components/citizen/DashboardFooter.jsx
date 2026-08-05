import './DashboardFooter.css';

export default function DashboardFooter({ compact = false, version = null }) {
    return (
        <footer className={`dashboard-footer ${compact ? 'compact' : ''} ${version ? 'with-version' : ''}`}>
            <div className="footer-left">
                <strong>SMARTMESH</strong>
                <p>© 2026 SmartMesh</p>
            </div>
            {version && <div className="footer-version">{version}</div>}
        </footer>
    );
}
