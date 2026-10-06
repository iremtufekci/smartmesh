const bcrypt = require('bcrypt');
const { User } = require('../models');

const DEFAULTS = {
    email: 'mobil.vatandas@smartmesh.com',
    password: 'Vatandas123!',
    name: 'İrem Tüfekçi',
    phone: '05533490218',
};

function getDemoCitizenConfig() {
    const email = String(process.env.DEMO_CITIZEN_EMAIL || DEFAULTS.email).trim().toLowerCase();
    const password = String(process.env.DEMO_CITIZEN_PASSWORD || DEFAULTS.password);
    const name = String(process.env.DEMO_CITIZEN_NAME || DEFAULTS.name).trim();
    const phone = String(process.env.DEMO_CITIZEN_PHONE || DEFAULTS.phone).trim();

    return { email, password, name, phone };
}

async function ensureDemoCitizenUser() {
    const config = getDemoCitizenConfig();
    const hashedPassword = await bcrypt.hash(config.password, 10);

    let user = await User.findOne({ where: { email: config.email } });

    if (!user) {
        user = await User.create({
            name: config.name,
            email: config.email,
            phone: config.phone,
            password: hashedPassword,
            role: 'citizen',
            accountStatus: 'active',
        });
        return user;
    }

    await user.update({
        name: config.name,
        phone: config.phone,
        role: 'citizen',
        password: hashedPassword,
        accountStatus: 'active',
        suspensionReason: null,
    });

    return user;
}

module.exports = {
    getDemoCitizenConfig,
    ensureDemoCitizenUser,
};
