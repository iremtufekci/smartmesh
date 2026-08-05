const { sequelize } = require('../config/database');
const osmRoadService = require('./osm_road_service');

const ROAD_TABLE = 'road_network';
const VERTICES_TABLE = `${ROAD_TABLE}_vertices_pgr`;
const AVG_SPEED_MPS = 30 / 3.6;
const MAX_SNAP_DISTANCE_M = 3500;
const ROUTE_PADDING_DEG = 0.08;
const ROUTE_POINT_PADDING_DEG = 0.06;

class PgRoutingService {
    constructor() {
        this.available = false;
        this.lastError = null;
    }

    isAvailable() {
        return this.available;
    }

    getLastError() {
        return this.lastError;
    }

    async ensureRoadNetwork() {
        try {
            await sequelize.query('CREATE EXTENSION IF NOT EXISTS postgis');
            await sequelize.query('CREATE EXTENSION IF NOT EXISTS pgrouting');

            await sequelize.query(`
                CREATE TABLE IF NOT EXISTS ${ROAD_TABLE} (
                    id SERIAL PRIMARY KEY,
                    source INTEGER,
                    target INTEGER,
                    cost DOUBLE PRECISION,
                    reverse_cost DOUBLE PRECISION,
                    name VARCHAR(255),
                    region VARCHAR(64),
                    geom geometry(LINESTRING, 4326) NOT NULL
                )
            `);

            await sequelize.query(`
                CREATE INDEX IF NOT EXISTS road_network_geom_idx
                ON ${ROAD_TABLE} USING GIST (geom)
            `);

            await sequelize.query(`
                ALTER TABLE ${ROAD_TABLE}
                ADD COLUMN IF NOT EXISTS osm_way_id BIGINT
            `);

            await sequelize.query(`
                CREATE UNIQUE INDEX IF NOT EXISTS road_network_osm_way_id_uq
                ON ${ROAD_TABLE} (osm_way_id)
            `);

            await sequelize.query(`
                DELETE FROM ${ROAD_TABLE}
                WHERE region IS NULL OR region IN ('normalized', 'route', 'demo')
                   OR region LIKE 'route-%'
                   OR region LIKE 'auto-%'
            `);

            this.available = true;
            this.lastError = null;
            console.log('pgRouting hazır (PostGIS + OpenStreetMap yol ağı modu).');
        } catch (error) {
            this.available = false;
            this.lastError = error.message;
            console.warn('pgRouting kurulamadı:', error.message);
        }
    }

    async ensureReady() {
        if (!this.available) {
            await this.ensureRoadNetwork();
        }
        return this.available;
    }

    async hasOsmRoadNetwork() {
        if (!this.available) {
            return false;
        }

        const rows = await sequelize.query(
            `SELECT COUNT(*)::int AS total FROM ${ROAD_TABLE} WHERE region = 'osm'`,
            { type: sequelize.QueryTypes.SELECT }
        );

        return (rows[0]?.total || 0) > 0;
    }

    async rebuildOsmTopology() {
        await this.ensureTopology();
    }

    async ensureTopology() {
        const countRows = await sequelize.query(
            `SELECT COUNT(*)::int AS total FROM ${ROAD_TABLE} WHERE region = 'osm'`,
            { type: sequelize.QueryTypes.SELECT }
        );

        if ((countRows[0]?.total || 0) === 0) {
            return;
        }

        await sequelize.query(`DROP TABLE IF EXISTS ${VERTICES_TABLE}`);

        await sequelize.query(`
            CREATE TABLE ${VERTICES_TABLE} AS
            SELECT *
            FROM pgr_extractVertices(
                'SELECT id, geom FROM ${ROAD_TABLE} WHERE region = ''osm'' ORDER BY id'
            )
        `);

        await sequelize.query(`
            CREATE INDEX IF NOT EXISTS road_network_vertices_pgr_geom_idx
            ON ${VERTICES_TABLE} USING GIST (geom)
        `);

        await sequelize.query(`UPDATE ${ROAD_TABLE} SET source = NULL, target = NULL WHERE region = 'osm'`);

        // ~5m tolerans: kavşaklarda uç noktaların birleşmesi için (il geneli OSM import)
        const snapTolerance = 0.00005;

        await sequelize.query(
            `UPDATE ${ROAD_TABLE} AS r
             SET source = v.id
             FROM ${VERTICES_TABLE} AS v
             WHERE r.region = 'osm'
               AND ST_DWithin(v.geom, ST_StartPoint(r.geom), :snapTolerance)`,
            { replacements: { snapTolerance } }
        );

        await sequelize.query(
            `UPDATE ${ROAD_TABLE} AS r
             SET target = v.id
             FROM ${VERTICES_TABLE} AS v
             WHERE r.region = 'osm'
               AND ST_DWithin(v.geom, ST_EndPoint(r.geom), :snapTolerance)`,
            { replacements: { snapTolerance } }
        );

        // Hâlâ bağlanmamış kenarlar için biraz daha geniş tolerans
        const looseTolerance = 0.00015;

        await sequelize.query(
            `UPDATE ${ROAD_TABLE} AS r
             SET source = v.id
             FROM ${VERTICES_TABLE} AS v
             WHERE r.region = 'osm'
               AND r.source IS NULL
               AND ST_DWithin(v.geom, ST_StartPoint(r.geom), :looseTolerance)`,
            { replacements: { looseTolerance } }
        );

        await sequelize.query(
            `UPDATE ${ROAD_TABLE} AS r
             SET target = v.id
             FROM ${VERTICES_TABLE} AS v
             WHERE r.region = 'osm'
               AND r.target IS NULL
               AND ST_DWithin(v.geom, ST_EndPoint(r.geom), :looseTolerance)`,
            { replacements: { looseTolerance } }
        );

        await sequelize.query(`
            UPDATE ${ROAD_TABLE}
            SET
                cost = ST_Length(geom::geography),
                reverse_cost = CASE
                    WHEN reverse_cost < 0 THEN -1
                    ELSE ST_Length(geom::geography)
                END
            WHERE region = 'osm'
              AND (cost IS NULL OR reverse_cost IS NULL OR cost = 0)
        `);
    }

    async hasValidTopology() {
        const rows = await sequelize.query(
            `SELECT COUNT(*)::int AS linked
             FROM ${ROAD_TABLE}
             WHERE region = 'osm' AND source IS NOT NULL AND target IS NOT NULL`,
            { type: sequelize.QueryTypes.SELECT }
        );

        return (rows[0]?.linked || 0) > 100;
    }

    async ensureOsmRoadsForRoute(workerLng, workerLat, issueLng, issueLat) {
        const points = [
            { lng: workerLng, lat: workerLat, label: 'personel' },
            { lng: issueLng, lat: issueLat, label: 'arıza' },
        ];

        let importedAny = false;

        for (const point of points) {
            const minLng = point.lng - ROUTE_POINT_PADDING_DEG;
            const maxLng = point.lng + ROUTE_POINT_PADDING_DEG;
            const minLat = point.lat - ROUTE_POINT_PADDING_DEG;
            const maxLat = point.lat + ROUTE_POINT_PADDING_DEG;

            try {
                const result = await osmRoadService.importOsmRoadsInBBox(
                    minLng,
                    minLat,
                    maxLng,
                    maxLat,
                    { minExisting: 10 }
                );
                if (result.imported && result.inserted > 0) {
                    importedAny = true;
                }
            } catch (error) {
                console.warn(`[pgRouting] ${point.label} bölgesi OSM importu başarısız:`, error.message);
            }
        }

        const midLng = (workerLng + issueLng) / 2;
        const midLat = (workerLat + issueLat) / 2;
        try {
            const midResult = await osmRoadService.importOsmRoadsInBBox(
                midLng - ROUTE_POINT_PADDING_DEG,
                midLat - ROUTE_POINT_PADDING_DEG,
                midLng + ROUTE_POINT_PADDING_DEG,
                midLat + ROUTE_POINT_PADDING_DEG,
                { minExisting: 10 }
            );
            if (midResult.imported && midResult.inserted > 0) {
                importedAny = true;
            }
        } catch (error) {
            console.warn('[pgRouting] orta nokta OSM importu başarısız:', error.message);
        }

        const minLng = Math.min(workerLng, issueLng) - ROUTE_PADDING_DEG;
        const maxLng = Math.max(workerLng, issueLng) + ROUTE_PADDING_DEG;
        const minLat = Math.min(workerLat, issueLat) - ROUTE_PADDING_DEG;
        const maxLat = Math.max(workerLat, issueLat) + ROUTE_PADDING_DEG;

        try {
            const corridor = await osmRoadService.importOsmRoadsInBBox(
                minLng,
                minLat,
                maxLng,
                maxLat,
                { minExisting: 40 }
            );
            if (corridor.imported && corridor.inserted > 0) {
                importedAny = true;
            }
        } catch (error) {
            console.warn('[pgRouting] koridor OSM importu başarısız:', error.message);
        }

        if (importedAny) {
            await this.rebuildOsmTopology();
        } else if (await this.hasValidTopology()) {
            return;
        } else if (await this.hasOsmRoadNetwork()) {
            await this.rebuildOsmTopology();
        }
    }

    buildStraightLineRoute(workerLng, workerLat, issueLng, issueLat, distanceMeters) {
        const meters = Math.round(distanceMeters);
        const durationSeconds = Math.max(60, Math.round(meters / AVG_SPEED_MPS));

        return {
            distanceMeters: meters,
            durationSeconds,
            durationMinutes: Math.max(1, Math.ceil(durationSeconds / 60)),
            geometry: {
                type: 'LineString',
                coordinates: [
                    [workerLng, workerLat],
                    [issueLng, issueLat],
                ],
            },
            source: 'postgis_straight',
            fallback: true,
        };
    }

    async getLargestComponentId() {
        const rows = await sequelize.query(
            `WITH cc AS (
                SELECT component FROM pgr_connectedComponents(
                    $$SELECT id, source, target, cost, reverse_cost FROM ${ROAD_TABLE} WHERE region = 'osm' AND source IS NOT NULL$$
                )
             )
             SELECT component, COUNT(*)::int AS nodes
             FROM cc
             GROUP BY component
             ORDER BY nodes DESC
             LIMIT 1`,
            { type: sequelize.QueryTypes.SELECT }
        );

        return rows[0]?.component ?? null;
    }

    async findNearestVerticesInComponent(lng, lat, componentId, limit = 8) {
        if (!componentId) {
            const vertex = await this.findNearestVertex(lng, lat);
            return vertex ? [{ id: vertex }] : [];
        }

        const rows = await sequelize.query(
            `SELECT
                v.id,
                ST_Distance(
                    v.geom::geography,
                    ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography
                ) AS snap_meters
             FROM ${VERTICES_TABLE} v
             INNER JOIN (
                SELECT node
                FROM pgr_connectedComponents(
                    $$SELECT id, source, target, cost, reverse_cost FROM ${ROAD_TABLE} WHERE region = 'osm' AND source IS NOT NULL$$
                )
                WHERE component = :componentId
             ) cc ON cc.node = v.id
             ORDER BY v.geom <-> ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)
             LIMIT :limit`,
            {
                replacements: { lng, lat, componentId, limit },
                type: sequelize.QueryTypes.SELECT,
            }
        );

        return rows.filter((row) => parseFloat(row.snap_meters) <= MAX_SNAP_DISTANCE_M);
    }

    flattenRouteGeometry(geometry) {
        if (!geometry?.coordinates?.length) {
            return [];
        }

        if (geometry.type === 'MultiLineString') {
            return geometry.coordinates.flatMap((line) =>
                line.filter((point) => Array.isArray(point) && point.length >= 2)
            );
        }

        return geometry.coordinates.filter((point) => Array.isArray(point) && point.length >= 2);
    }

    attachRouteEndpoints(route, workerLng, workerLat, issueLng, issueLat) {
        const roadCoords = this.flattenRouteGeometry(route.geometry);
        if (!roadCoords.length) {
            return route;
        }

        const coordinates = [
            [workerLng, workerLat],
            ...roadCoords,
            [issueLng, issueLat],
        ];

        return {
            ...route,
            geometry: {
                type: 'LineString',
                coordinates,
            },
        };
    }

    async findBestVertexRoute(workerLng, workerLat, issueLng, issueLat, componentId) {
        const airDistance = await this.getAirDistanceMeters(workerLng, workerLat, issueLng, issueLat);
        const minRouteMeters = Math.max(80, airDistance * 0.35);

        const startCandidates = await this.findNearestVerticesInComponent(
            workerLng,
            workerLat,
            componentId,
            8
        );
        const endCandidates = await this.findNearestVerticesInComponent(
            issueLng,
            issueLat,
            componentId,
            8
        );

        if (!startCandidates.length || !endCandidates.length) {
            return null;
        }

        for (const start of startCandidates) {
            for (const end of endCandidates) {
                if (String(start.id) === String(end.id)) {
                    continue;
                }

                let route = await this.runDijkstra(start.id, end.id, false);
                if (!route) {
                    route = await this.runDijkstra(start.id, end.id, true);
                }
                if (!route || route.distanceMeters < minRouteMeters) {
                    continue;
                }

                return route;
            }
        }

        return null;
    }

    async findNearestVertex(lng, lat) {
        const rows = await sequelize.query(
            `SELECT
                v.id,
                ST_Distance(
                    v.geom::geography,
                    ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography
                ) AS snap_meters
             FROM ${VERTICES_TABLE} v
             ORDER BY v.geom <-> ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)
             LIMIT 1`,
            {
                replacements: { lng, lat },
                type: sequelize.QueryTypes.SELECT,
            }
        );

        const row = rows[0];
        if (!row || parseFloat(row.snap_meters) > MAX_SNAP_DISTANCE_M) {
            return null;
        }

        return row.id;
    }

    async getAirDistanceMeters(workerLng, workerLat, issueLng, issueLat) {
        const rows = await sequelize.query(
            `SELECT ST_Distance(
                ST_SetSRID(ST_MakePoint(:workerLng, :workerLat), 4326)::geography,
                ST_SetSRID(ST_MakePoint(:issueLng, :issueLat), 4326)::geography
             ) AS distance_meters`,
            {
                replacements: { workerLng, workerLat, issueLng, issueLat },
                type: sequelize.QueryTypes.SELECT,
            }
        );

        return parseFloat(rows[0]?.distance_meters || 0);
    }

    async runDijkstra(startNode, endNode, directed = false) {
        const routeRows = await sequelize.query(
            `WITH dijkstra AS (
                SELECT seq, edge, cost, agg_cost
                FROM pgr_dijkstra(
                    $$SELECT id, source, target, cost, reverse_cost FROM ${ROAD_TABLE} WHERE region = 'osm' AND source IS NOT NULL AND target IS NOT NULL AND cost > 0$$,
                    CAST(:startNode AS BIGINT),
                    CAST(:endNode AS BIGINT),
                    ${directed}
                )
                WHERE edge > 0
             ),
             summary AS (
                SELECT
                    COALESCE(SUM(cost), 0) AS distance_meters,
                    ST_AsGeoJSON(
                        ST_MakeLine(
                            (
                                SELECT array_agg(dp.geom ORDER BY d2.seq, dp.path, dp.ord)
                                FROM dijkstra d2
                                JOIN ${ROAD_TABLE} rn2 ON rn2.id = d2.edge
                                CROSS JOIN LATERAL ST_DumpPoints(rn2.geom) WITH ORDINALITY AS dp(path, geom, ord)
                            )
                        )
                    ) AS route_geojson
                FROM dijkstra
             )
             SELECT distance_meters, route_geojson FROM summary`,
            {
                replacements: { startNode, endNode },
                type: sequelize.QueryTypes.SELECT,
            }
        );

        const routeRow = routeRows[0];
        if (!routeRow?.route_geojson) {
            return null;
        }

        const geometry = JSON.parse(routeRow.route_geojson);
        const distanceMeters = Math.round(parseFloat(routeRow.distance_meters || 0));

        if (distanceMeters <= 0) {
            return null;
        }

        const durationSeconds = Math.max(60, Math.round(distanceMeters / AVG_SPEED_MPS));

        return {
            distanceMeters,
            durationSeconds,
            durationMinutes: Math.max(1, Math.ceil(durationSeconds / 60)),
            geometry,
            source: 'pgrouting',
        };
    }

    async calculateRoute(workerLng, workerLat, issueLng, issueLat) {
        const ready = await this.ensureReady();
        if (!ready) {
            throw new Error('pgRouting kurulu değil. PostGIS pgRouting eklentisini kontrol edin.');
        }

        await this.ensureOsmRoadsForRoute(workerLng, workerLat, issueLng, issueLat);

        if (!(await this.hasOsmRoadNetwork())) {
            throw new Error('OpenStreetMap yol verisi yüklenemedi. npm run import:osm-samsun komutunu çalıştırın.');
        }

        const mainComponentId = await this.getLargestComponentId();

        let route = await this.findBestVertexRoute(
            workerLng,
            workerLat,
            issueLng,
            issueLat,
            mainComponentId
        );

        if (!route) {
            throw new Error('pgRouting bu iki nokta arasında sokak rotası bulamadı.');
        }

        return this.attachRouteEndpoints(route, workerLng, workerLat, issueLng, issueLat);
    }
}

module.exports = new PgRoutingService();
