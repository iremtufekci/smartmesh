require('dotenv').config();
const { sequelize } = require('../src/config/database');
const osmRoadService = require('../src/services/osm_road_service');
const pgroutingService = require('../src/services/pgrouting_service');

async function main() {
    await sequelize.authenticate();
    await pgroutingService.ensureRoadNetwork();

    console.log('Samsun ili OSM yol verisi indiriliyor (15-30 dk sürebilir)...');
    const result = await osmRoadService.importSamsunProvince();
    console.log('Import özeti:', result);

    if (result.inserted > 0 || result.tilesSkipped > 0) {
        console.log('pgRouting topolojisi oluşturuluyor...');
        await pgroutingService.rebuildOsmTopology();
        console.log('pgRouting topolojisi hazır.');
    }

    await sequelize.close();
    process.exit(0);
}

main().catch(async (error) => {
    console.error('OSM import başarısız:', error.message);
    try {
        await sequelize.close();
    } catch {
        // ignore
    }
    process.exit(1);
});
