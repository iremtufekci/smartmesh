import './CitizenReportDetail.css';

export default function CitizenReportDetail({ onBack }) {
    return (
        <div className="report-detail-wrapper">
            <div className="detail-top-bar">
                <div className="title-left">
                    <div className="badge-row">
                        <span className="status-dot yellow"></span>
                        <span className="report-id">SM-2847-ELK</span>
                        <span className="type-badge">TECHNICAL_REPORT</span>
                    </div>
                    <h2>Sokak Aydınlatması Arızası</h2>
                    <p>İstiklal Caddesi No: 45 önündeki aydınlatma direği yanmıyor.</p>
                </div>
                <div className="action-buttons">
                    <button type="button" className="outline-action-btn" onClick={onBack}>
                        ← GERİ DÖN
                    </button>
                    <button type="button" className="outline-action-btn">EKİP ATA</button>
                    <button type="button" className="primary-action-btn">DURUMU GÜNCELLE</button>
                </div>
            </div>

            <div className="detail-content-grid">
                <div className="left-column">
                    <div className="card-box">
                        <div className="card-box-header">
                            <h3>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="header-icon">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                </svg>
                                İŞLEM GEÇMİŞİ
                            </h3>
                            <span className="sub-code">DATA_REF_01</span>
                        </div>
                        <hr className="divider" />

                        <div className="timeline">
                            <div className="timeline-item completed">
                                <div className="timeline-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </div>
                                <div className="timeline-info">
                                    <h4>Bildirim Alındı</h4>
                                    <span className="timeline-date">12 Ekim 2024 - 09:42</span>
                                    <p className="timeline-desc timeline-desc--highlight">
                                        &quot;Vatandaş mobil uygulama üzerinden fotoğraf ile bildirim yaptı.&quot;
                                    </p>
                                </div>
                            </div>

                            <div className="timeline-item completed">
                                <div className="timeline-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </div>
                                <div className="timeline-info">
                                    <h4>İnceleme Başlatıldı</h4>
                                    <span className="timeline-date">12 Ekim 2024 - 10:15</span>
                                    <p className="timeline-desc">Sistem tarafından otomatik kontrol edildi.</p>
                                </div>
                            </div>

                            <div className="timeline-item active">
                                <div className="timeline-icon timeline-icon--active">
                                    <span className="active-ring"></span>
                                </div>
                                <div className="timeline-info">
                                    <h4>Ekip Yönlendirildi</h4>
                                    <span className="timeline-date">12 Ekim 2024 - 11:30</span>
                                    <div className="team-box">
                                        <span className="team-label">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                                            </svg>
                                            <strong>Bakım Ekibi #04</strong>
                                        </span>
                                        <small>Tahmini varış: 25 dk</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card-box card-box--spaced">
                        <div className="card-box-header">
                            <h3>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="header-icon">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                </svg>
                                DETAYLAR
                            </h3>
                        </div>
                        <hr className="divider" />
                        <div className="details-grid-info">
                            <div>
                                <span className="info-label">Kategori</span>
                                <p className="info-val">Aydınlatma</p>
                            </div>
                            <div>
                                <span className="info-label">Önem Derecesi</span>
                                <p className="info-val alert-text">
                                    <span className="priority-icon">!</span> Orta
                                </p>
                            </div>
                        </div>
                        <div className="coord-section">
                            <span className="info-label">Koordinat Verisi</span>
                            <div className="coord-box">
                                <code>41°00&apos;49&quot;N 28°57&apos;18&quot;E</code>
                                <button type="button" className="copy-btn" aria-label="Koordinatı kopyala">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="9" y="9" width="13" height="13" rx="2" />
                                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="middle-column">
                    <div className="map-view-box">
                        <div className="map-pin">📍</div>
                        <div className="map-pin-badge">
                            <span className="gps-dot"></span> GPS_LOCK_VERIFIED
                        </div>
                    </div>
                </div>

                <div className="right-column">
                    <div className="card-box">
                        <div className="card-box-header">
                            <h3>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="header-icon">
                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <polyline points="21 15 16 10 5 21" />
                                </svg>
                                GÖRSEL EK
                            </h3>
                        </div>
                        <hr className="divider" />
                        <div className="image-preview-container">
                            <img
                                src="https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?q=80&w=600&auto=format&fit=crop"
                                alt="Arıza görseli"
                            />
                            <button type="button" className="zoom-btn" aria-label="Görseli büyüt">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.3-4.3" />
                                    <line x1="11" y1="8" x2="11" y2="14" />
                                    <line x1="8" y1="11" x2="14" y2="11" />
                                </svg>
                            </button>
                        </div>
                        <div className="image-meta">
                            <span>IMG_39284.JPG</span>
                            <small>1.2 MB | 4032x3024</small>
                        </div>
                        <button type="button" className="download-btn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            İNDİR
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
