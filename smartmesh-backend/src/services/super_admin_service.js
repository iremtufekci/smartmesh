const bcrypt = require('bcrypt');
const { User } = require('../models');

function getSuperAdminConfig() {
    const email = String(process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
    const password = String(process.env.SUPER_ADMIN_PASSWORD || '');
    const name = String(process.env.SUPER_ADMIN_NAME || 'Süper Admin').trim();

    if (!email || !password) {
        return null;
    }

    return { email, password, name };
}

function isSuperAdminEmail(email) {
    const config = getSuperAdminConfig();
    if (!config) {
        return false;
    }

    return String(email || '').trim().toLowerCase() === config.email;
}

function validateSuperAdminPassword(password) {
    const config = getSuperAdminConfig();
    if (!config) {
        return false;
    }

    return String(password || '') === config.password;
}

async function ensureSuperAdminUser() {
    const config = getSuperAdminConfig();
    if (!config) {
        throw new Error('Süper admin yapılandırması eksik. .env dosyasını kontrol edin.');
    }

    const hashedPassword = await bcrypt.hash(config.password, 10);

    let user = await User.findOne({ where: { email: config.email } });

    if (!user) {
        user = await User.create({
            name: config.name,
            email: config.email,
            password: hashedPassword,
            role: 'super_admin',
            accountStatus: 'active',
        });
        return user;
    }

    await user.update({
        name: config.name,
        role: 'super_admin',
        password: hashedPassword,
        accountStatus: 'active',
        suspensionReason: null,
    });

    return user;
}

module.exports = {
    getSuperAdminConfig,
    isSuperAdminEmail,
    validateSuperAdminPassword,
    ensureSuperAdminUser,
};
