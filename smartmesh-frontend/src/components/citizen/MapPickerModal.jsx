import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import './MapPickerModal.css';

const DEFAULT_CENTER = { lat: 41.2867, lng: 36.33 };

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

export default function MapPickerModal({ isOpen, onClose, onConfirm, initialPosition }) {
    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const [selectedPosition, setSelectedPosition] = useState(initialPosition || null);

    useEffect(() => {
        if (isOpen) {
            setSelectedPosition(initialPosition || null);
        }
    }, [isOpen, initialPosition]);

    useEffect(() => {
        if (!isOpen || !mapContainerRef.current) return;

        const start = initialPosition || DEFAULT_CENTER;
        const map = L.map(mapContainerRef.current, {
            center: [start.lat, start.lng],
            zoom: initialPosition ? 15 : 12,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        if (initialPosition) {
            markerRef.current = L.marker([initialPosition.lat, initialPosition.lng]).addTo(map);
        }

        map.on('click', (event) => {
            const { lat, lng } = event.latlng;
            const position = { lat, lng };
            setSelectedPosition(position);

            if (markerRef.current) {
                markerRef.current.setLatLng([lat, lng]);
            } else {
                markerRef.current = L.marker([lat, lng]).addTo(map);
            }
        });

        mapRef.current = map;

        const resizeTimer = setTimeout(() => map.invalidateSize(), 100);

        return () => {
            clearTimeout(resizeTimer);
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
        };
    }, [isOpen, initialPosition]);

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (!selectedPosition) return;
        onConfirm(selectedPosition);
        onClose();
    };

    return (
        <div className="map-modal-overlay" onClick={onClose} role="presentation">
            <div
                className="map-modal-content"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="map-modal-title"
            >
                <div className="map-modal-header">
                    <h3 id="map-modal-title">Haritadan Konum Seçin</h3>
                    <button type="button" className="map-modal-close" onClick={onClose} aria-label="Kapat">
                        ×
                    </button>
                </div>
                <p className="map-modal-hint">Samsun haritasında sorunun bulunduğu noktaya tıklayın.</p>
                {selectedPosition && (
                    <p className="map-modal-coords">
                        📍 {selectedPosition.lat.toFixed(6)}° N, {selectedPosition.lng.toFixed(6)}° E
                    </p>
                )}
                <div ref={mapContainerRef} className="map-modal-map" />
                <div className="map-modal-actions">
                    <button type="button" className="map-modal-btn map-modal-btn--ghost" onClick={onClose}>
                        İptal
                    </button>
                    <button
                        type="button"
                        className="map-modal-btn map-modal-btn--primary"
                        onClick={handleConfirm}
                        disabled={!selectedPosition}
                    >
                        Konumu Onayla
                    </button>
                </div>
            </div>
        </div>
    );
}
