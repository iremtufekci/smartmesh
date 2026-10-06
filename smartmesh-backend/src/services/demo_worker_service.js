const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const { User } = require('../models');

const DEFAULTS = {
    email: 'tufekcirem90@gmail.com',
    name: 'irem',
};

function getTestWorkerConfig() {
    const email = String(process.env.DEMO_WORKER_EMAIL || DEFAULTS.email).trim().toLowerCase();
    const nameHint = String(process.env.DEMO_WORKER_NAME || DEFAULTS.name).trim();

    return { email, nameHint };
}

async function findActiveWorkerByEmail(email) {
    if (!email) return null;

    return User.findOne({
        where: {
            email,
            role: 'worker',
            accountStatus: 'active',
        },
    });
}

async function findActiveWorkerByName(nameHint) {
    if (!nameHint) return null;

    return User.findOne({
        where: {
            role: 'worker',
            accountStatus: 'active',
            name: { [Op.iLike]: `%${nameHint}%` },
        },
        order: [['id', 'ASC']],
    });
}

async function getTestWorkerUser() {
    const config = getTestWorkerConfig();

    const byEmail = await findActiveWorkerByEmail(config.email);
    if (byEmail) return byEmail;

    const byName = await findActiveWorkerByName(config.nameHint);
    if (byName) return byName;

    const fallback = await User.findOne({
        where: { role: 'worker', accountStatus: 'active' },
        order: [['id', 'ASC']],
    });
    if (fallback) return fallback;

    throw new Error("Veritabanında aktif saha personeli bulunamadı.");
}

async function ensureDemoWorkerUser() {
    const config = getTestWorkerConfig();
    const hashedPassword = await bcrypt.hash(
        String(process.env.DEMO_WORKER_PASSWORD || 'Personel123!'),
        10,
    );

    let user = await findActiveWorkerByEmail(config.email);
    if (user) {
        await user.update({
            role: 'worker',
            workerStatus: 'available',
            accountStatus: 'active',
            suspensionReason: null,
        });
        return user;
    }

    user = await User.create({
        name: process.env.DEMO_WORKER_NAME || 'Demo Saha Personeli',
        email: config.email,
        phone: process.env.DEMO_WORKER_PHONE || '05550000001',
        tcNo: process.env.DEMO_WORKER_TC_NO || '10000000001',
        password: hashedPassword,
        role: 'worker',
        workerStatus: 'available',
        accountStatus: 'active',
    });

    return user;
}

module.exports = {
    getTestWorkerConfig,
    getTestWorkerUser,
    ensureDemoWorkerUser,
};
