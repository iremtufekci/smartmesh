require('dotenv').config();
const { sequelize } = require('../src/config/database');
const pgr = require('../src/services/pgrouting_service');

(async () => {
    const issues = await sequelize.query(
        `SELECT id, "adressText",
            ST_X(location::geometry) AS lng,
            ST_Y(location::geometry) AS lat
         FROM issues
         ORDER BY id DESC
         LIMIT 5`,
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log('issues:', issues);

    // Atakum test: worker on Atatürk Bulvarı, issue on Camii Merkez Sokak area
    const workerLng = 36.1418;
    const workerLat = 41.4185;
    const issue = issues.find((row) => row.id === 9) || issues[0];
    if (!issue) {
        await sequelize.close();
        return;
    }

    await pgr.ensureReady();
    const route = await pgr.calculateRoute(workerLng, workerLat, issue.lng, issue.lat);
    const g = route.geometry;
    const countPoints = (geom) => {
        if (!geom?.coordinates) return 0;
        if (geom.type === 'MultiLineString') {
            return geom.coordinates.reduce((sum, line) => sum + line.length, 0);
        }
        return geom.coordinates.length;
    };

    console.log('route:', {
        source: route.source,
        distanceMeters: route.distanceMeters,
        type: g?.type,
        pointCount: countPoints(g),
        segmentCount: g?.type === 'MultiLineString' ? g.coordinates.length : 1,
        segmentLengths: g?.type === 'MultiLineString' ? g.coordinates.map((l) => l.length) : [g?.coordinates?.length],
    });

    await sequelize.close();
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
