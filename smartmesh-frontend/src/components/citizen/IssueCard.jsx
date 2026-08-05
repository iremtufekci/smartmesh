import './IssueCard.css';

export default function IssueCard({
    category,
    categoryLabel,
    dotColor,
    code,
    title,
    location,
    status,
    statusVariant,
    time,
    image,
    onClick,
    isQuickReport = false,
}) {
    if (isQuickReport) {
        return (
            <div className="issue-card quick-report-card" onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onClick?.()}>
                <div className="quick-content">
                    <div className="plus-icon-circle">+</div>
                    <h3>Hızlı Bildirim</h3>
                    <p>Fotoğraf yükleyin ve konumu otomatik olarak paylaşın.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="issue-card" onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onClick?.()}>
            <div className="card-header">
                <span className={`badge ${category}`}>
                    <span className={`dot ${dotColor}`}></span>
                    {categoryLabel}
                </span>
                <span className="code">{code}</span>
            </div>
            <h3>{title}</h3>
            <p className="location">📍 {location}</p>
            <div className="card-footer">
                <span className={`status-badge ${statusVariant}`}>{status}</span>
                <span className="time">{time}</span>
            </div>
            {image && (
                <div className="card-image-box">
                    <img src={image} alt={title} loading="lazy" />
                </div>
            )}
        </div>
    );
}
