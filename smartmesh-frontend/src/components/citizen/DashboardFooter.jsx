import './DashboardFooter.css';

export default function DashboardFooter({ compact = false, version = null }) {
    return (
        <footer className={`dashboard-footer ${compact ? 'compact' : ''} ${version ? 'with-version' : ''}`}>
            <div className="footer-brand">
                <strong>SMARTMESH</strong>
                <p>Samsun’daki açık altyapı bildirimlerini haritada toplayan belediye platformu.</p>
            </div>
            <div className="footer-bottom">
                <p>© 2026 SmartMesh</p>
                {version && <div className="footer-version">{version}</div>}
            </div>
        </footer>
    );
}
