import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import './RouteMap.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const workerIcon = L.divIcon({
    className: 'route-map-marker route-map-marker--worker',
    html: '<span>W</span>',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
});

const issueIcon = L.divIcon({
    className: 'route-map-marker route-map-marker--issue',
    html: '<span>!</span>',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
});

const routeLineStyle = {
    color: '#002d54',
    weight: 5,
    opacity: 0.9,
};

function normalizeLineGroups(geometry) {
    if (!geometry?.coordinates?.length) {
        return [];
    }

    if (geometry.type === 'MultiLineString') {
        return geometry.coordinates;
    }

    const first = geometry.coordinates[0];
    if (Array.isArray(first?.[0])) {
        return geometry.coordinates;
    }

    return [geometry.coordinates];
}

function addRoutePolylines(map, geometry) {
    const layers = [];
    const lineGroups = normalizeLineGroups(geometry);

    lineGroups.forEach((line) => {
        if (!line?.length) return;
        const latLngs = line
            .filter((point) => Array.isArray(point) && point.length >= 2)
            .map(([lng, lat]) => [lat, lng]);
        if (latLngs.length < 2) return;
        layers.push(L.polyline(latLngs, routeLineStyle).addTo(map));
    });

    return layers;
}

export default function RouteMap({ worker, issue, routeGeometry, straightLineGeometry }) {
    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);

    useEffect(() => {
        if (!mapContainerRef.current || !worker || !issue) return;

        const map = L.map(mapContainerRef.current, {
            center: [worker.latitude, worker.longitude],
            zoom: 14,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        L.marker([worker.latitude, worker.longitude], { icon: workerIcon })
            .addTo(map)
            .bindPopup('Siz (Personel)');

        L.marker([issue.latitude, issue.longitude], { icon: issueIcon })
            .addTo(map)
            .bindPopup(issue.adressText || 'Arıza Konumu');

        const layers = [];

        if (routeGeometry?.coordinates?.length) {
            layers.push(...addRoutePolylines(map, routeGeometry));
        } else if (straightLineGeometry?.coordinates?.length) {
            const lineLatLngs = straightLineGeometry.coordinates.map(([lng, lat]) => [lat, lng]);
            const straightLine = L.polyline(lineLatLngs, {
                color: '#64748b',
                weight: 3,
                dashArray: '8 8',
                opacity: 0.8,
            }).addTo(map);
            layers.push(straightLine);
        }

        const bounds = L.latLngBounds([
            [worker.latitude, worker.longitude],
            [issue.latitude, issue.longitude],
        ]);

        layers.forEach((layer) => {
            if (layer.getBounds) {
                bounds.extend(layer.getBounds());
            }
        });

        map.fitBounds(bounds, { padding: [48, 48] });

        mapRef.current = map;

        const resizeTimer = setTimeout(() => map.invalidateSize(), 150);

        return () => {
            clearTimeout(resizeTimer);
            map.remove();
            mapRef.current = null;
        };
    }, [worker, issue, routeGeometry, straightLineGeometry]);

    return <div className="route-map" ref={mapContainerRef} aria-label="Rota haritası" />;
}
