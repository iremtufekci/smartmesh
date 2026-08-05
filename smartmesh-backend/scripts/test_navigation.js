require('dotenv').config();
const { sequelize } = require('../src/config/database');
const navigationService = require('../src/services/navigation_service');
const pgroutingService = require('../src/services/pgrouting_service');

async function main() {
    await sequelize.authenticate();

    const issue = await sequelize.query(
        'SELECT id, ST_AsText(location) AS loc FROM issues WHERE id = 2',
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log('Issue 2:', issue);

    const wrongWay = await sequelize.query(
        `SELECT ST_Distance(
            ST_SetSRID(ST_MakePoint(36.33, 41.28), 4326)::geography,
            i.location::geography
        ) AS distance_meters
        FROM issues i WHERE i.id = 2`,
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log('Direct distance (Samsun approx):', wrongWay);

    const broken = await sequelize.query(
        `SELECT 42 AS distance_meters`,
        { type: sequelize.QueryTypes.SELECT }
    );
    const [brokenDestructured] = await sequelize.query(
        `SELECT 42 AS distance_meters`,
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log('QueryTypes.SELECT returns:', broken);
    console.log('After [rows] destructure:', brokenDestructured, 'brokenDestructured[0]:', brokenDestructured?.[0]);

    const postgis = await navigationService.getPostgisDistance(36.33, 41.28, 2);
    console.log('getPostgisDistance result:', postgis);

    const nav = await navigationService.getIssueNavigation(2, 1, { latitude: 41.28, longitude: 36.33 });
    console.log('Full navigation:', JSON.stringify({
        air: nav.postgis.distanceMeters,
        route: nav.route?.distanceMeters,
        source: nav.route?.source,
        duration: nav.route?.durationMinutes,
    }));

    await pgroutingService.ensureRoadNetwork();
    console.log('pgRouting available:', pgroutingService.isAvailable());

    if (pgroutingService.isAvailable()) {
        const route = await pgroutingService.calculateRoute(36.33, 41.28, 36.35, 41.30);
        console.log('pgRoute Samsun:', route);
    }

    process.exit(0);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
