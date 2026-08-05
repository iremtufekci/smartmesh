const { sequelize } = require('../config/database');

const ROAD_TABLE = 'road_network';
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const MIN_ROADS_IN_BBOX = 80;
const MIN_ROADS_IN_TILE = 15;
const TILE_STEP_DEG = 0.10;
const OVERPASS_DELAY_MS = 4000;
const OVERPASS_MAX_RETRIES = 3;

/** Samsun ili yaklaşık sınır kutusu (OSM import) */
const SAMSUN_PROVINCE_BBOX = {
    minLng: 34.805,
    minLat: 40.868,
    maxLng: 37.248,
    maxLat: 41.583,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class OsmRoadService {
    getSamsunProvinceBBox() {
        return { ...SAMSUN_PROVINCE_BBOX };
    }

    buildTileGrid(bbox, stepDeg = TILE_STEP_DEG) {
        const tiles = [];

        for (let lat = bbox.minLat; lat < bbox.maxLat; lat += stepDeg) {
            for (let lng = bbox.minLng; lng < bbox.maxLng; lng += stepDeg) {
                tiles.push({
                    minLng: lng,
                    minLat: lat,
                    maxLng: Math.min(lng + stepDeg, bbox.maxLng),
                    maxLat: Math.min(lat + stepDeg, bbox.maxLat),
                });
            }
        }

        return tiles;
    }

    async countRoadsInBBox(minLng, minLat, maxLng, maxLat) {
        const rows = await sequelize.query(
            `SELECT COUNT(*)::int AS total
             FROM ${ROAD_TABLE}
             WHERE region = 'osm'
               AND ST_Intersects(
                    geom,
                    ST_MakeEnvelope(:minLng, :minLat, :maxLng, :maxLat, 4326)
               )`,
            {
                replacements: { minLng, minLat, maxLng, maxLat },
                type: sequelize.QueryTypes.SELECT,
            }
        );

        return rows[0]?.total || 0;
    }

    buildOverpassQuery(south, west, north, east) {
        return `[out:json][timeout:180];
(
  way["highway"]["highway"!~"^(footway|path|steps|cycleway|pedestrian|track|bridleway|corridor|elevator)$"](${south},${west},${north},${east});
);
out geom;`;
    }

    async fetchOsmWays(south, west, north, east) {
        const query = this.buildOverpassQuery(south, west, north, east);
        let lastError = null;

        for (let attempt = 1; attempt <= OVERPASS_MAX_RETRIES; attempt += 1) {
            try {
                const response = await fetch(OVERPASS_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'text/plain; charset=utf-8',
                        'User-Agent': 'SmartMesh/1.0 (municipal routing)',
                    },
                    body: query,
                });

                if (!response.ok) {
                    throw new Error(`Overpass API hatası: ${response.status}`);
                }

                const payload = await response.json();
                return Array.isArray(payload.elements) ? payload.elements : [];
            } catch (error) {
                lastError = error;
                if (attempt < OVERPASS_MAX_RETRIES) {
                    console.warn(`Overpass denemesi ${attempt}/${OVERPASS_MAX_RETRIES} başarısız, tekrar deneniyor...`);
                    await sleep(OVERPASS_DELAY_MS * attempt);
                }
            }
        }

        throw lastError || new Error('Overpass API yanıt vermedi.');
    }

    isOneway(tags = {}) {
        const value = String(tags.oneway || '').toLowerCase();
        return value === 'yes' || value === '1' || value === 'true';
    }

    async insertWay(way) {
        const coords = way.geometry?.filter((point) => point.lat != null && point.lon != null) || [];

        if (coords.length < 2) {
            return false;
        }

        const wktCoords = coords.map((point) => `${point.lon} ${point.lat}`).join(', ');
        const name = way.tags?.name || way.tags?.['name:tr'] || `osm-way-${way.id}`;
        const oneway = this.isOneway(way.tags);
        const osmWayId = Number(way.id);

        if (Number.isFinite(osmWayId)) {
            const existing = await sequelize.query(
                `SELECT 1 FROM ${ROAD_TABLE} WHERE osm_way_id = :osmWayId LIMIT 1`,
                {
                    replacements: { osmWayId },
                    type: sequelize.QueryTypes.SELECT,
                }
            );
            if (existing.length > 0) {
                return false;
            }
        }

        await sequelize.query(
            `INSERT INTO ${ROAD_TABLE} (name, region, geom, cost, reverse_cost, osm_way_id)
             VALUES (
                :name,
                'osm',
                ST_SetSRID(ST_GeomFromText(:wkt), 4326),
                ST_Length(ST_SetSRID(ST_GeomFromText(:wkt), 4326)::geography),
                CASE
                    WHEN :oneway THEN -1
                    ELSE ST_Length(ST_SetSRID(ST_GeomFromText(:wkt), 4326)::geography)
                END,
                :osmWayId
             )`,
            {
                replacements: {
                    name: String(name).slice(0, 250),
                    wkt: `LINESTRING(${wktCoords})`,
                    oneway,
                    osmWayId: Number.isFinite(osmWayId) ? osmWayId : null,
                },
            }
        );

        return true;
    }

    async importOsmRoadsInBBox(minLng, minLat, maxLng, maxLat, { minExisting = MIN_ROADS_IN_BBOX } = {}) {
        await sequelize.query(`
            ALTER TABLE ${ROAD_TABLE}
            ADD COLUMN IF NOT EXISTS osm_way_id BIGINT
        `);

        const existing = await this.countRoadsInBBox(minLng, minLat, maxLng, maxLat);
        if (minExisting > 0 && existing >= minExisting) {
            return { imported: false, count: existing, inserted: 0 };
        }

        console.log(
            `OpenStreetMap yolları indiriliyor: [${minLat.toFixed(3)}, ${minLng.toFixed(3)}] - [${maxLat.toFixed(3)}, ${maxLng.toFixed(3)}]`
        );

        const elements = await this.fetchOsmWays(minLat, minLng, maxLat, maxLng);
        const ways = elements.filter((item) => item.type === 'way' && item.geometry);

        let inserted = 0;
        for (const way of ways) {
            const ok = await this.insertWay(way);
            if (ok) inserted += 1;
        }

        console.log(`  → ${inserted} yeni segment eklendi (${ways.length} way işlendi).`);

        return { imported: true, count: existing + inserted, inserted };
    }

    async ensureOsmRoadsInBBox(minLng, minLat, maxLng, maxLat) {
        return this.importOsmRoadsInBBox(minLng, minLat, maxLng, maxLat, {
            minExisting: MIN_ROADS_IN_BBOX,
        });
    }

    /** Samsun ili genelinde OSM yollarını karo karo indirir */
    async importSamsunProvince() {
        const bbox = this.getSamsunProvinceBBox();
        const tiles = this.buildTileGrid(bbox, TILE_STEP_DEG);

        console.log(`Samsun ili OSM importu başlıyor (${tiles.length} karo)...`);

        let totalInserted = 0;
        let tilesImported = 0;
        let tilesSkipped = 0;

        for (let index = 0; index < tiles.length; index += 1) {
            const tile = tiles[index];
            const label = `[${index + 1}/${tiles.length}]`;

            try {
                const result = await this.importOsmRoadsInBBox(
                    tile.minLng,
                    tile.minLat,
                    tile.maxLng,
                    tile.maxLat,
                    { minExisting: MIN_ROADS_IN_TILE }
                );

                if (result.imported) {
                    tilesImported += 1;
                    totalInserted += result.inserted;
                } else {
                    tilesSkipped += 1;
                    console.log(`${label} atlandı (${result.count} yol zaten mevcut).`);
                }
            } catch (error) {
                console.warn(`${label} hata: ${error.message}`);
            }

            if (index < tiles.length - 1) {
                await sleep(OVERPASS_DELAY_MS);
            }
        }

        const summary = {
            tiles: tiles.length,
            tilesImported,
            tilesSkipped,
            inserted: totalInserted,
            bbox: SAMSUN_PROVINCE_BBOX,
        };

        console.log('Samsun ili OSM importu tamamlandı:', summary);
        return summary;
    }

    /** @deprecated importSamsunProvince kullanın */
    async importSamsunCity() {
        return this.importSamsunProvince();
    }
}

module.exports = new OsmRoadService();
