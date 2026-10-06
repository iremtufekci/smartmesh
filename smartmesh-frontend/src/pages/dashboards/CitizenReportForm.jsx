import { useEffect, useRef, useState } from 'react';
import API from '../../services/api';
import MapPickerModal from '../../components/citizen/MapPickerModal';
import { buildAddressText, reverseGeocode } from '../../utils/geocoding';
import './CitizenReportForm.css';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function CitizenReportForm({ onSuccess }) {
    const fileInputRef = useRef(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [il, setIl] = useState('');
    const [ilce, setIlce] = useState('');
    const [mahalle, setMahalle] = useState('');
    const [sokak, setSokak] = useState('');
    const [binaNo, setBinaNo] = useState('');
    const [addressLoading, setAddressLoading] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [location, setLocation] = useState(null);
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [formErrors, setFormErrors] = useState({});

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setIl('');
        setIlce('');
        setMahalle('');
        setSokak('');
        setBinaNo('');
        setAddressLoading(false);
        setImageFile(null);
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }
        setImagePreview('');
        setLocation(null);
        setIsMapOpen(false);
        setShowConfirm(false);
        setFormErrors({});
        setErrorMessage('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const handleImageSelect = (file) => {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setFormErrors((prev) => ({ ...prev, image: 'Sadece görsel dosyası yükleyebilirsiniz.' }));
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setFormErrors((prev) => ({ ...prev, image: 'Görsel en fazla 10MB olabilir.' }));
            return;
        }

        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setFormErrors((prev) => ({ ...prev, image: '' }));
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        handleImageSelect(file);
    };

    const validateForm = () => {
        const errors = {};
        const adressText = buildAddressText({ il, ilce, mahalle, sokak, binaNo });

        if (!imageFile) errors.image = 'Görsel yüklemek zorunludur.';
        if (!location) errors.location = 'Haritadan konum seçmek zorunludur.';
        if (!il.trim()) errors.il = 'İl bilgisi zorunludur.';
        if (!ilce.trim()) errors.ilce = 'İlçe bilgisi zorunludur.';
        if (!mahalle.trim()) errors.mahalle = 'Mahalle bilgisi zorunludur.';
        if (!sokak.trim()) errors.sokak = 'Sokak bilgisi zorunludur.';
        if (!binaNo.trim()) errors.binaNo = 'Bina no zorunludur.';
        if (!adressText.trim()) errors.adressText = 'Adres bilgisi zorunludur.';
        if (!title.trim()) errors.title = 'Başlık girmek zorunludur.';
        if (!description.trim()) errors.description = 'Açıklama girmek zorunludur.';

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmitRequest = (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (!validateForm()) return;
        setShowConfirm(true);
    };

    const handleConfirmSubmit = async () => {
        setSubmitting(true);
        setErrorMessage('');

        try {
            const adressText = buildAddressText({ il, ilce, mahalle, sokak, binaNo });
            const formData = new FormData();
            formData.append('image', imageFile);
            formData.append('title', title.trim());
            formData.append('description', description.trim());
            formData.append('adressText', adressText);
            formData.append('latitude', String(location.lat));
            formData.append('longitude', String(location.lng));

            const response = await API.post('/issues', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const ai = response.data?.smartMeshAi;
            const duplicate = response.data?.duplicate;
            const aiNote = ai
                ? ` SmartMesh AI: ${ai.category} — Öncelik: ${ai.priorityLabel}.`
                : '';
            const duplicateNote = duplicate
                ? ` Aynı noktada benzer kayıt bulundu: ${duplicate.code}. Bildiriminiz bu kayda eklendi (${duplicate.supportCount}. bildirim).`
                : '';

            setShowConfirm(false);
            resetForm();
            setSuccessMessage(
                duplicate
                    ? `Yeni iş emri açılmadı.${duplicateNote}${aiNote}`
                    : `Bildiriminiz SmartMesh ağına başarıyla iletildi!${aiNote}`,
            );
            setTimeout(() => {
                setSuccessMessage('');
                onSuccess?.();
            }, duplicate ? 4200 : 1500);
        } catch (error) {
            const message =
                error.response?.data?.hata ||
                error.response?.data?.error ||
                error.message ||
                'Bildirim gönderilirken bir hata oluştu.';
            setErrorMessage(message);
            setShowConfirm(false);
        } finally {
            setSubmitting(false);
        }
    };

    const handleMapConfirm = async (position) => {
        setLocation(position);
        setFormErrors((prev) => ({ ...prev, location: '' }));
        setAddressLoading(true);

        try {
            const address = await reverseGeocode(position.lat, position.lng);
            setIl(address.il);
            setIlce(address.ilce);
            setMahalle(address.mahalle);
            setSokak(address.sokak);
            setBinaNo(address.binaNo);
            setFormErrors((prev) => ({
                ...prev,
                il: '',
                ilce: '',
                mahalle: '',
                sokak: '',
                binaNo: '',
                adressText: '',
            }));
        } catch (error) {
            console.error('Adres otomatik doldurulamadı:', error);
            setErrorMessage('Konum seçildi fakat adres otomatik doldurulamadı. Lütfen elle girin.');
        } finally {
            setAddressLoading(false);
        }
    };

    return (
        <div className="report-container-wrapper">
            <div className="report-card-box">
                <div className="report-card-header">
                    <h3>
                        <span className="title-dot"></span>
                        Yeni Altyapı Bildirimi
                    </h3>
                    <span className="ref-code">YENİ BİLDİRİM · ✨ SmartMesh AI</span>
                </div>
                <hr className="divider" />

                <form onSubmit={handleSubmitRequest}>
                    <label className="section-label">GÖRSEL YÜKLE *</label>
                    <div
                        className={`upload-dropzone${imagePreview ? ' upload-dropzone--filled' : ''}`}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/jpg,image/webp"
                            hidden
                            onChange={(e) => handleImageSelect(e.target.files?.[0])}
                        />
                        {imagePreview ? (
                            <img src={imagePreview} alt="Yüklenen görsel önizlemesi" className="upload-preview" />
                        ) : (
                            <>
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
                            </>
                        )}
                    </div>
                    {formErrors.image && <p className="field-error">{formErrors.image}</p>}

                    <div className="form-group form-group--spaced">
                        <label className="section-label">BAŞLIK *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Sorunu kısaca özetleyin..."
                            className="map-input map-input--standalone"
                            maxLength={120}
                        />
                        {formErrors.title && <p className="field-error">{formErrors.title}</p>}
                    </div>

                    <div className="form-group form-group--spaced">
                        <label className="section-label">KONUM (HARİTA) *</label>
                        <div className="mini-map-box">
                            {location ? (
                                <div className="map-coordinates">
                                    📍 {location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E
                                </div>
                            ) : (
                                <div className="map-coordinates map-coordinates--placeholder">
                                    Henüz konum seçilmedi
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            className="map-select-btn"
                            onClick={() => setIsMapOpen(true)}
                        >
                            Haritada Seç ↗
                        </button>
                        {formErrors.location && <p className="field-error">{formErrors.location}</p>}
                    </div>

                    <div className="address-fields-grid">
                        <div className="form-group">
                            <label className="section-label">İL *</label>
                            <input
                                type="text"
                                value={il}
                                onChange={(e) => setIl(e.target.value)}
                                placeholder="İl"
                                className="map-input map-input--standalone"
                            />
                            {formErrors.il && <p className="field-error">{formErrors.il}</p>}
                        </div>
                        <div className="form-group">
                            <label className="section-label">İLÇE *</label>
                            <input
                                type="text"
                                value={ilce}
                                onChange={(e) => setIlce(e.target.value)}
                                placeholder="İlçe"
                                className="map-input map-input--standalone"
                            />
                            {formErrors.ilce && <p className="field-error">{formErrors.ilce}</p>}
                        </div>
                        <div className="form-group">
                            <label className="section-label">MAHALLE *</label>
                            <input
                                type="text"
                                value={mahalle}
                                onChange={(e) => setMahalle(e.target.value)}
                                placeholder="Mahalle"
                                className="map-input map-input--standalone"
                            />
                            {formErrors.mahalle && <p className="field-error">{formErrors.mahalle}</p>}
                        </div>
                        <div className="form-group form-group--address-wide">
                            <label className="section-label">SOKAK *</label>
                            <input
                                type="text"
                                value={sokak}
                                onChange={(e) => setSokak(e.target.value)}
                                placeholder="Sokak / cadde"
                                className="map-input map-input--standalone"
                            />
                            {formErrors.sokak && <p className="field-error">{formErrors.sokak}</p>}
                        </div>
                        <div className="form-group">
                            <label className="section-label">BİNA NO *</label>
                            <input
                                type="text"
                                value={binaNo}
                                onChange={(e) => setBinaNo(e.target.value)}
                                placeholder="Bina numarası"
                                className="map-input map-input--standalone"
                            />
                            {formErrors.binaNo && <p className="field-error">{formErrors.binaNo}</p>}
                        </div>
                    </div>

                    {addressLoading && (
                        <p className="address-loading-hint">Adres bilgisi haritadan alınıyor...</p>
                    )}

                    <div className="form-group form-group--spaced">
                        <label className="section-label">AÇIKLAMA *</label>
                        <textarea
                            rows="4"
                            placeholder="Lütfen sorunun detaylarını mühendislik titizliğiyle açıklayınız..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            className="form-textarea"
                        />
                        {formErrors.description && <p className="field-error">{formErrors.description}</p>}
                    </div>

                    <hr className="divider" />

                    <div className="form-footer-row">
                        <span className="warning-text">
                            * Kategori ve öncelik SmartMesh AI tarafından otomatik belirlenir.
                        </span>
                        <button type="submit" className="submit-report-btn" disabled={submitting}>
                            GÖNDER
                            <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                            </svg>
                        </button>
                    </div>
                </form>

                {errorMessage && <p className="error-msg">{errorMessage}</p>}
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

            <MapPickerModal
                isOpen={isMapOpen}
                onClose={() => setIsMapOpen(false)}
                onConfirm={handleMapConfirm}
                initialPosition={location}
            />

            {showConfirm && (
                <div className="confirm-modal-overlay" onClick={() => !submitting && setShowConfirm(false)} role="presentation">
                    <div className="confirm-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
                        <h3>Emin misiniz?</h3>
                        <p>Bildiriminiz kaydedilecek ve ilgili birimlere iletilecektir. Devam etmek istiyor musunuz?</p>
                        <div className="confirm-modal-actions">
                            <button
                                type="button"
                                className="confirm-btn confirm-btn--ghost"
                                onClick={() => setShowConfirm(false)}
                                disabled={submitting}
                            >
                                Vazgeç
                            </button>
                            <button
                                type="button"
                                className="confirm-btn confirm-btn--primary"
                                onClick={handleConfirmSubmit}
                                disabled={submitting}
                            >
                                {submitting ? 'Kaydediliyor...' : 'Evet, Gönder'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
