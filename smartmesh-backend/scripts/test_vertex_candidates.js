require('dotenv').config();
const { sequelize } = require('../src/config/database');

const ROAD_TABLE = 'road_network';
const VERTICES_TABLE = `${ROAD_TABLE}_vertices_pgr`;

async function findCandidates(lng, lat, componentId, limit = 8) {
    return sequelize.query(
        `SELECT v.id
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
}

(async () => {
    const workerLng = 36.1418;
    const workerLat = 41.4185;
    const issueLng = 36.14141464233399;
    const issueLat = 41.426484475957345;

    const mc = (
        await sequelize.query(
            `WITH cc AS (
                SELECT component FROM pgr_connectedComponents(
                    $$SELECT id, source, target, cost, reverse_cost FROM ${ROAD_TABLE} WHERE region = 'osm' AND source IS NOT NULL$$
                )
             )
             SELECT component FROM cc GROUP BY component ORDER BY COUNT(*) DESC LIMIT 1`,
            { type: sequelize.QueryTypes.SELECT }
        )
    )[0].component;

    const starts = await findCandidates(workerLng, workerLat, mc);
    const ends = await findCandidates(issueLng, issueLat, mc);
    console.log(
        'starts',
        starts.map((r) => r.id),
        'ends',
        ends.map((r) => r.id)
    );

    let best = null;
    for (const s of starts) {
        for (const e of ends) {
            if (String(s.id) === String(e.id)) continue;
            const rows = await sequelize.query(
                `WITH dijkstra AS (
                    SELECT seq, edge, cost
                    FROM pgr_dijkstra(
                        $$SELECT id, source, target, cost, reverse_cost FROM ${ROAD_TABLE} WHERE region = 'osm' AND source IS NOT NULL AND cost > 0$$,
                        CAST(:start AS BIGINT),
                        CAST(:end AS BIGINT),
                        false
                    )
                    WHERE edge > 0
                 )
                 SELECT COUNT(*)::int AS segments, COALESCE(SUM(cost),0) AS meters FROM dijkstra`,
                {
                    replacements: { start: s.id, end: e.id },
                    type: sequelize.QueryTypes.SELECT,
                }
            );
            const row = rows[0];
            if (row.segments > 0 && (!best || row.meters < best.meters)) {
                best = { start: s.id, end: e.id, ...row };
            }
        }
    }

    console.log('best route:', best);
    await sequelize.close();
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
