require('dotenv').config();
const pgr = require('../src/services/pgrouting_service');

async function main() {
    pgr.available = false;
    const route = await pgr.calculateRoute(36.233, 41.347, 36.3357, 41.2776);
    console.log('atakum route:', route?.source, route?.distanceMeters);
    process.exit(route?.source === 'pgrouting' ? 0 : 1);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
