require('dotenv').config();
const { sequelize } = require('../src/config/database');

(async () => {
    for (const [label, lng, lat] of [
        ['worker', 36.1418, 41.4185],
        ['issue', 36.14141464233399, 41.426484475957345],
    ]) {
        const edges = await sequelize.query(
            `SELECT edge_id, fraction, distance,
                rn.source, rn.target
             FROM pgr_findCloseEdges(
                $roads$SELECT id, geom FROM road_network WHERE region = 'osm' AND cost > 0$roads$,
                ST_SetSRID(ST_MakePoint(:lng, :lat), 4326),
                1.5,
                cap => 3
             ) ce
             JOIN road_network rn ON rn.id = ce.edge_id`,
            { replacements: { lng, lat }, type: sequelize.QueryTypes.SELECT }
        );
        console.log(label, edges);
    }

    const path = await sequelize.query(
        `WITH dijkstra AS (
            SELECT edge, cost FROM pgr_dijkstra(
                $edges$SELECT id, source, target, cost, reverse_cost FROM road_network WHERE region='osm' AND cost>0$edges$,
                CAST(7788 AS BIGINT),
                CAST(7723 AS BIGINT),
                false
            ) WHERE edge > 0
         ) SELECT COUNT(*) segments, SUM(cost) meters FROM dijkstra`,
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log('7788->7723', path[0]);

    await sequelize.close();
})().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
