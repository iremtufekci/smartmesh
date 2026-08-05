require('dotenv').config();
const { sequelize } = require('../src/config/database');
const pgroutingService = require('../src/services/pgrouting_service');

async function main() {
    await sequelize.authenticate();
    await pgroutingService.ensureRoadNetwork();
    console.log('pgRouting kurulumu tamamlandı.');
    process.exit(0);
}

main().catch((error) => {
    console.error('pgRouting kurulumu başarısız:', error.message);
    process.exit(1);
});
