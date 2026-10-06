import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './CitizenIssueMap.css';

const SAMSUN_CENTER = [41.2867, 36.33];
const SAMSUN_BOUNDS = { minLat: 40.868, maxLat: 41.583, minLng: 34.805, maxLng: 37.248 };
const DETAIL_ZOOM = 16;

const getCoordinates = (issue) => {
    const coords = issue?.location?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return null;
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < SAMSUN_BOUNDS.minLat || lat > SAMSUN_BOUNDS.maxLat) return null;
    if (lng < SAMSUN_BOUNDS.minLng || lng > SAMSUN_BOUNDS.maxLng) return null;
    return { lat, lng };
};

const HEAT_RADIUS = 16;

const heatStyle = (count) => {
    if (count >= 6) return { color: '#450a0a', fillColor: '#450a0a', radius: HEAT_RADIUS, fillOpacity: 0.95 };
    if (count >= 3) return { color: '#7f1d1d', fillColor: '#7f1d1d', radius: HEAT_RADIUS, fillOpacity: 0.92 };
    if (count >= 2) return { color: '#991b1b', fillColor: '#b91c1c', radius: HEAT_RADIUS, fillOpacity: 0.9 };
    return { color: '#fca5a5', fillColor: '#f87171', radius: HEAT_RADIUS, fillOpacity: 0.85 };
};

const clusterIssues = (issues) => {
    const groups = new Map();
    issues.forEach((issue) => {
        const key = `${issue.position.lat.toFixed(2)}:${issue.position.lng.toFixed(2)}`;
        const group = groups.get(key) || [];
        group.push(issue);
        groups.set(key, group);
    });
    return [...groups.values()];
};

export default function CitizenIssueMap({ issues, onSelect }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const layerRef = useRef(null);
    const onSelectRef = useRef(onSelect);
    onSelectRef.current = onSelect;

    const activeIssues = useMemo(
        () =>
            (issues || [])
                .filter((issue) => issue.status && issue.status !== 'resolved')
                .map((issue) => {
                    const position = getCoordinates(issue);
                    if (!position) return null;
                    return { ...issue, position };
                })
                .filter(Boolean),
        [issues],
    );

    const workingIssues = useMemo(
        () => activeIssues.filter((issue) => issue.status === 'in_progress'),
        [activeIssues],
    );

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return undefined;

        const map = L.map(containerRef.current, {
            center: SAMSUN_CENTER,
            zoom: 12,
            scrollWheelZoom: true,
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap',
        }).addTo(map);

        layerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;
        const timer = setTimeout(() => map.invalidateSize(), 200);

        return () => {
            clearTimeout(timer);
            map.remove();
            mapRef.current = null;
            layerRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const layer = layerRef.current;
        if (!map || !layer) return undefined;

        const draw = () => {
            layer.clearLayers();
            const zoom = map.getZoom();
            const detailed = zoom >= DETAIL_ZOOM;

            if (!detailed) {
                clusterIssues(activeIssues).forEach((group) => {
                    const lat = group.reduce((sum, issue) => sum + issue.position.lat, 0) / group.length;
                    const lng = group.reduce((sum, issue) => sum + issue.position.lng, 0) / group.length;
                    const style = heatStyle(group.length);
                    const blob = L.circleMarker([lat, lng], {
                        ...style,
                        weight: 2,
                    }).addTo(layer);
                    blob.bindTooltip(
                        group.length === 1 ? '1 açık sorun' : `${group.length} açık sorun`,
                        { direction: 'top' },
                    );
                    blob.on('click', (event) => {
                        L.DomEvent.stopPropagation(event);
                        map.setView([lat, lng], DETAIL_ZOOM, { animate: false });
                    });
                });
            } else {
                activeIssues.forEach((issue) => {
                    const marker = L.circleMarker([issue.position.lat, issue.position.lng], {
                        radius: 8,
                        color: '#7f1d1d',
                        weight: 2,
                        fillColor: '#dc2626',
                        fillOpacity: 0.95,
                    }).addTo(layer);
                    marker.bindTooltip(`SM-${issue.id} · ${issue.title || 'Sorun'}`, { direction: 'top' });
                    marker.on('click', (event) => {
                        L.DomEvent.stopPropagation(event);
                        onSelectRef.current?.(issue.id);
                    });
                });
            }

            workingIssues.forEach((issue) => {
                const workerName = issue.assignedWorker?.name || 'Saha personeli';
                const marker = L.circleMarker(
                    [issue.position.lat + 0.0012, issue.position.lng + 0.0012],
                    {
                        radius: 7,
                        color: '#1e3a8a',
                        weight: 2,
                        fillColor: '#2563eb',
                        fillOpacity: 0.95,
                    },
                ).addTo(layer);
                marker.bindTooltip(`${workerName} bu sorunda çalışıyor`, { direction: 'top' });
                marker.on('click', (event) => {
                    L.DomEvent.stopPropagation(event);
                    if (map.getZoom() < DETAIL_ZOOM) {
                        map.setView([issue.position.lat, issue.position.lng], DETAIL_ZOOM, { animate: false });
                        return;
                    }
                    onSelectRef.current?.(issue.id);
                });
            });
        };

        draw();
        map.invalidateSize();
        map.on('zoomend', draw);
        const timer = setTimeout(() => map.invalidateSize(), 150);
        return () => {
            clearTimeout(timer);
            map.off('zoomend', draw);
        };
    }, [activeIssues, workingIssues]);

    return (
        <section className="citizen-issue-map" aria-label="Açık sorun haritası">
            <div className="citizen-issue-map-header">
                <div>
                    <h2>Samsun Sorun Haritası</h2>
                    <p>
                        Aynı bölgede açık sorun arttıkça alan daha kırmızı olur. Alana basınca yakınlaşır,
                        kırmızı noktaya basınca o bildirimin detayı açılır. Mavi nokta çalışan personeldir.
                        Sonuçlanan kayıtlar gösterilmez.
                    </p>
                </div>
                <span className="citizen-issue-map-count">{activeIssues.length} aktif sorun</span>
            </div>
            <div ref={containerRef} className="citizen-issue-map-canvas" />
        </section>
    );
}
