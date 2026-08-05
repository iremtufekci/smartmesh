require('dotenv').config();
const { sequelize } = require('../src/config/database');
const pgr = require('../src/services/pgrouting_service');

(async () => {
    await pgr.ensureReady();
    console.log('Rebuilding topology with improved tolerance...');
    await pgr.rebuildOsmTopology();
    await sequelize.close();
})();
