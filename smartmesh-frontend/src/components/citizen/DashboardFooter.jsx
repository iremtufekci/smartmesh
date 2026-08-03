import './DashboardFooter.css';

export default function DashboardFooter({ compact = false, version = null }) {
    return (
        <footer className={`dashboard-footer ${compact ? 'compact' : ''} ${version ? 'with-version' : ''}`}>
            <div className="footer-left">
                <strong>SMARTMESH</strong>
                <p>© 2024 SmartMesh Municipal Infrastructure</p>
            </div>
            <div className="footer-links">
                <a href="#municipal">Municipal Services</a>
                <a href="#help">Help</a>
                <a href="#privacy">Privacy</a>
            </div>
            {version && <div className="footer-version">{version}</div>}
        </footer>
    );
}
