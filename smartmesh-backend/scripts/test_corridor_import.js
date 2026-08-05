require('dotenv').config();
const { sequelize } = require('../src/config/database');

const workerLng = 36.33;
const workerLat = 41.28;
const issueLng = 36.141415;
const issueLat = 41.426484;

(async () => {
    const start = await sequelize.query(
        `SELECT id FROM road_network_vertices_pgr ORDER BY geom <-> ST_SetSRID(ST_MakePoint(:lng,:lat),4326) LIMIT 1`,
        { replacements: { lng: workerLng, lat: workerLat }, type: sequelize.QueryTypes.SELECT }
    );
    const end = await sequelize.query(
        `SELECT id FROM road_network_vertices_pgr ORDER BY geom <-> ST_SetSRID(ST_MakePoint(:lng,:lat),4326) LIMIT 1`,
        { replacements: { lng: issueLng, lat: issueLat }, type: sequelize.QueryTypes.SELECT }
    );

    const comps = await sequelize.query(
        `SELECT node, component FROM pgr_connectedComponents(
            $$SELECT id, source, target, cost, reverse_cost FROM road_network WHERE region = 'osm' AND source IS NOT NULL$$
         ) WHERE node IN (:start, :end)`,
        { replacements: { start: start[0].id, end: end[0].id }, type: sequelize.QueryTypes.SELECT }
    );
    console.log('vertices', start[0].id, end[0].id, 'components', comps);

    await sequelize.close();
})();
