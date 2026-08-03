import './CitizenReportForm.css';

export default function CitizenReportForm({
    category,
    setCategory,
    description,
    setDescription,
    handleSubmitReport,
    successMessage,
}) {
    return (
        <div className="report-container-wrapper">
            <div className="report-card-box">
                <div className="report-card-header">
                    <h3>
                        <span className="title-dot"></span>
                        Yeni Altyapı Bildirimi
                    </h3>
                    <span className="ref-code">REF-2024-KM92</span>
                </div>
                <hr className="divider" />

                <form onSubmit={handleSubmitReport}>
                    <label className="section-label">GÖRSEL YÜKLE</label>
                    <div className="upload-dropzone">
                        <div className="upload-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                        </div>
                        <p>
                            Görseli sürükleyin veya <span className="highlight-text">dosya seçin</span>
                        </p>
                        <span className="upload-info">PNG, JPG (Maks. 10MB)</span>
                    </div>

                    <div className="form-grid-row">
                        <div className="form-group">
                            <label className="section-label">
                                KATEGORİ
                                <span className="ai-badge">✨ AI ÖNERİSİ AKTİF</span>
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                required
                                className="form-select"
                            >
                                <option value="">Kategori Seçiniz</option>
                                <option value="electric">Elektrik</option>
                                <option value="water">Su & Kanalizasyon</option>
                                <option value="road">Yol & Kaldırım</option>
                                <option value="cleaning">Temizlik</option>
                                <option value="park">Park & Bahçe</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="section-label">KONUM</label>
                            <div className="mini-map-box">
                                <div className="map-coordinates">📍 39.9334° N, 32.8597° E</div>
                            </div>
                            <div className="map-input-wrapper">
                                <input
                                    type="text"
                                    placeholder="Konumu haritada seç..."
                                    className="map-input"
                                    readOnly
                                />
                                <span className="map-link-icon" aria-hidden="true">↗</span>
                            </div>
                        </div>
                    </div>

                    <div className="form-group form-group--spaced">
                        <label className="section-label">AÇIKLAMA</label>
                        <textarea
                            rows="4"
                            placeholder="Lütfen sorunun detaylarını mühendislik titizliğiyle açıklayınız..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            className="form-textarea"
                        />
                    </div>

                    <hr className="divider" />

                    <div className="form-footer-row">
                        <span className="warning-text">
                            * Bildiriminiz SmartMesh ağı tarafından anında işleme alınacaktır.
                        </span>
                        <button type="submit" className="submit-report-btn">
                            GÖNDER
                            <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                            </svg>
                        </button>
                    </div>
                </form>

                {successMessage && <p className="success-msg">{successMessage}</p>}
            </div>

            <div className="info-cards-grid">
                <div className="info-box">
                    <div className="info-box-icon">🛡️</div>
                    <h4>Güvenli Veri</h4>
                    <p>Tüm bildirimler uçtan uca şifrelenmiş altyapı üzerinden iletilir.</p>
                </div>
                <div className="info-box">
                    <div className="info-box-icon">⚡</div>
                    <h4>Hızlı Yanıt</h4>
                    <p>AI destekli önceliklendirme ile acil durumlara 15 dakikada müdahale.</p>
                </div>
                <div className="info-box">
                    <div className="info-box-icon">📈</div>
                    <h4>Şeffaf Takip</h4>
                    <p>Bildiriminizin her adımını monospaced veri akışı ile izleyin.</p>
                </div>
            </div>
        </div>
    );
}
