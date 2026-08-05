const { sequelize } = require('../config/database');
const { Issue, User } = require('../models');
const pgroutingService = require('./pgrouting_service');

class NavigationService {
    async updateWorkerLocation(workerId, latitude, longitude) {
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        if (Number.isNaN(lat) || Number.isNaN(lng)) {
            throw new Error('Geçersiz konum koordinatları.');
        }

        const user = await User.findByPk(workerId);
        if (!user || user.role !== 'worker') {
            throw new Error('Geçersiz personel.');
        }

        await user.update({
            currentLocation: {
                type: 'Point',
                coordinates: [lng, lat],
            },
        });

        return { latitude: lat, longitude: lng };
    }

    async getPostgisDistance(workerLng, workerLat, issueId) {
        const rows = await sequelize.query(
            `SELECT
                ST_Distance(
                    ST_SetSRID(ST_MakePoint(:workerLng, :workerLat), 4326)::geography,
                    i.location::geography
                ) AS distance_meters,
                ST_AsGeoJSON(
                    ST_MakeLine(
                        ST_SetSRID(ST_MakePoint(:workerLng, :workerLat), 4326),
                        i.location
                    )
                ) AS straight_line_geojson
            FROM issues i
            WHERE i.id = :issueId`,
            {
                replacements: { workerLng, workerLat, issueId },
                type: sequelize.QueryTypes.SELECT,
            }
        );

        return rows[0] || null;
    }

    async resolveRoadRoute(workerLng, workerLat, issueLng, issueLat) {
        return pgroutingService.calculateRoute(workerLng, workerLat, issueLng, issueLat);
    }

    async getIssueNavigation(issueId, workerId, { latitude, longitude } = {}) {
        const issue = await Issue.findByPk(issueId);
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }

        const issueCoords = issue.location?.coordinates;
        if (!Array.isArray(issueCoords) || issueCoords.length < 2) {
            throw new Error('Arıza konumu bulunamadı.');
        }

        const issueLng = issueCoords[0];
        const issueLat = issueCoords[1];

        let workerLat = latitude != null ? parseFloat(latitude) : null;
        let workerLng = longitude != null ? parseFloat(longitude) : null;

        if (workerLat == null || workerLng == null || Number.isNaN(workerLat) || Number.isNaN(workerLng)) {
            const worker = await User.findByPk(workerId);
            const workerCoords = worker?.currentLocation?.coordinates;
            if (Array.isArray(workerCoords) && workerCoords.length >= 2) {
                workerLng = workerCoords[0];
                workerLat = workerCoords[1];
            }
        }

        if (workerLat == null || workerLng == null) {
            throw new Error('Personel konumu alınamadı. Lütfen konum iznini açın.');
        }

        await this.updateWorkerLocation(workerId, workerLat, workerLng);

        const postgis = await this.getPostgisDistance(workerLng, workerLat, issueId);
        const airDistanceMeters = Math.round(parseFloat(postgis?.distance_meters || 0));

        const route = await this.resolveRoadRoute(workerLng, workerLat, issueLng, issueLat);

        const straightLineGeoJson = postgis?.straight_line_geojson
            ? JSON.parse(postgis.straight_line_geojson)
            : null;

        return {
            worker: { latitude: workerLat, longitude: workerLng },
            issue: {
                id: issue.id,
                latitude: issueLat,
                longitude: issueLng,
                adressText: issue.adressText,
            },
            postgis: {
                distanceMeters: airDistanceMeters,
                straightLine: straightLineGeoJson,
            },
            route,
            routingEngine: route?.source === 'pgrouting' ? 'pgrouting' : 'unknown',
            pgRoutingAvailable: pgroutingService.isAvailable(),
            pgRoutingOsmLoaded: await pgroutingService.hasOsmRoadNetwork(),
            routeNote:
                route?.source === 'pgrouting'
                    ? 'Rota PostGIS pgRouting ile OpenStreetMap sokak verisi üzerinden hesaplandı.'
                    : 'Sokak rotası hesaplanamadı.',
        };
    }
}

module.exports = new NavigationService();
