require('dotenv').config();
const pgr = require('../src/services/pgrouting_service');

async function main() {
    await pgr.ensureRoadNetwork();
    console.log('Topoloji oluşturuluyor...');
    await pgr.rebuildOsmTopology();

    const { sequelize } = require('../src/config/database');
    const stats = await sequelize.query(
        `SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE source IS NOT NULL AND target IS NOT NULL)::int AS linked
         FROM road_network WHERE region = 'osm'`,
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log('Yol istatistikleri:', stats[0]);

    const route = await pgr.calculateRoute(36.233, 41.347, 36.3357, 41.2776);
    console.log('Test rota:', route?.source, route?.distanceMeters, 'm');

    process.exit(0);
}

main().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
