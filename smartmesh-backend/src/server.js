require('dotenv').config();
const app = require('./app');
const { sequelize, Category, SystemLog } = require('./models');

const PORT = process.env.PORT || 3000;

const DEFAULT_CATEGORIES = [
    { name: 'Elektrik', description: 'Elektrik ve sokak aydınlatması sorunları' },
    { name: 'Su & Kanalizasyon', description: 'Su borusu, kanalizasyon ve altyapı arızaları' },
    { name: 'Yol & Kaldırım', description: 'Yol, asfalt ve kaldırım bozulmaları' },
    { name: 'Temizlik', description: 'Çöp, temizlik ve çevre sorunları' },
    { name: 'Park & Bahçe', description: 'Park, bahçe ve yeşil alan bakımı' },
];

async function seedDefaultCategories() {
    const count = await Category.count();
    if (count === 0) {
        await Category.bulkCreate(DEFAULT_CATEGORIES);
        console.log('Varsayılan kategoriler veritabanına eklendi.');
    }
}

async function seedSystemLogsIfEmpty() {
    const count = await SystemLog.count();
    if (count === 0) {
        await SystemLog.bulkCreate([
            {
                level: 'info',
                message: 'Sistem senkronizasyonu başarıyla tamamlandı.',
                ipAddress: '127.0.0.1',
            },
            {
                level: 'warning',
                message: 'Bekleyen yüksek öncelikli bildirim sayısı eşik değerini aştı.',
                ipAddress: '127.0.0.1',
            },
            {
                level: 'error',
                message: 'Geçersiz kimlik doğrulama denemesi algılandı.',
                ipAddress: '192.168.1.45',
            },
            {
                level: 'info',
                message: 'Super Admin panel istatistikleri güncellendi.',
                ipAddress: '127.0.0.1',
            },
        ]);
        console.log('Varsayılan sistem logları eklendi.');
    }
}

async function seedSystemArchitectureSettings() {
    const systemSettingsService = require('./services/system_settings_service');
    await systemSettingsService.ensureDefaults();
}

async function seedPortalIdentitySettings() {
    const portalIdentityService = require('./services/portal_identity_service');
    await portalIdentityService.ensureDefaults();
}

async function syncAllWorkerStatuses() {
    const userService = require('./services/user_service');
    const { User } = require('./models');

    const workers = await User.findAll({
        where: { role: 'worker' },
        attributes: ['id'],
    });

    await Promise.all(workers.map((worker) => userService.syncWorkerStatus(worker.id)));
}

async function ensureSuperAdminFromEnv() {
    const superAdminService = require('./services/super_admin_service');
    const config = superAdminService.getSuperAdminConfig();

    if (!config) {
        console.warn('SUPER_ADMIN_EMAIL ve SUPER_ADMIN_PASSWORD .env içinde tanımlı değil.');
        return;
    }

    await superAdminService.ensureSuperAdminUser();
    console.log(`Süper admin hesabı .env üzerinden hazır: ${config.email}`);
}

async function setupPgRouting() {
    const pgroutingService = require('./services/pgrouting_service');
    await pgroutingService.ensureRoadNetwork();
}

sequelize.sync({ alter: true })
    .then(async () => {
        console.log('Veritabanı bağlantısı sağlandı ve tablolar başarıyla oluşturuldu/güncellendi!');
        await seedDefaultCategories();
        await seedSystemLogsIfEmpty();
        await seedSystemArchitectureSettings();
        await seedPortalIdentitySettings();
        await ensureSuperAdminFromEnv();
        await syncAllWorkerStatuses();
        await setupPgRouting();

        app.listen(PORT, () => {
            console.log(`Sunucu ${PORT} portunda başarıyla çalışıyor...`);
        });
    })
    .catch(err => {
        console.error('Veritabanına bağlanırken veya tabloları oluştururken hata oluştu:', err);
    });
