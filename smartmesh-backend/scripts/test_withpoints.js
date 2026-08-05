require('dotenv').config();
const { sequelize } = require('../src/config/database');

(async () => {
    const route = await sequelize.query(
        `WITH d AS (
            SELECT edge, cost FROM pgr_dijkstra(
                $$SELECT id, source, target, cost, reverse_cost FROM road_network WHERE region = 'osm' AND source IS NOT NULL AND cost > 0$$,
                20097::bigint, 7777::bigint, directed := false
            ) WHERE edge > 0
         )
         SELECT COUNT(*)::int AS segments, COALESCE(SUM(cost),0) AS meters FROM d`,
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log(route[0]);
    await sequelize.close();
})();
