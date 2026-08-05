const { PortalIdentitySettings, SystemLog } = require('../models');

const PORTAL_DEFAULTS = {
    logoUrl: null,
    appTitle: 'SmartMesh Municipal Infrast',
    themeColors: JSON.stringify(['#1e3a8a', '#2563eb', '#0f172a']),
};

const DEFAULT_THEME_COLORS = ['#1e3a8a', '#2563eb', '#0f172a'];

const parseThemeColors = (value) => {
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_THEME_COLORS;
    } catch {
        return DEFAULT_THEME_COLORS;
    }
};

class PortalIdentityService {
    async ensureDefaults() {
        const count = await PortalIdentitySettings.count();
        if (count === 0) {
            await PortalIdentitySettings.create(PORTAL_DEFAULTS);
        }
    }

    async getSettingsRecord() {
        await this.ensureDefaults();
        return PortalIdentitySettings.findOne({ order: [['id', 'ASC']] });
    }

    formatSettings(record) {
        return {
            logoUrl: record.logoUrl,
            appTitle: record.appTitle,
            themeColors: parseThemeColors(record.themeColors),
            updatedAt: record.updatedAt,
        };
    }

    async getPortalIdentity() {
        const record = await this.getSettingsRecord();
        return this.formatSettings(record);
    }

    async updatePortalIdentity(payload, userId) {
        const record = await this.getSettingsRecord();
        const updates = {};

        if (payload.appTitle !== undefined) {
            const title = String(payload.appTitle).trim();
            if (!title) {
                throw new Error('Uygulama başlığı boş olamaz.');
            }
            if (title.length > 120) {
                throw new Error('Uygulama başlığı en fazla 120 karakter olabilir.');
            }
            updates.appTitle = title;
        }

        if (payload.themeColors !== undefined) {
            if (!Array.isArray(payload.themeColors) || payload.themeColors.length === 0) {
                throw new Error('En az bir tema rengi seçilmelidir.');
            }
            updates.themeColors = JSON.stringify(payload.themeColors.slice(0, 6));
        }

        updates.updatedBy = userId || null;

        await record.update(updates);

        await SystemLog.create({
            level: 'info',
            message: 'Portal kimliği ayarları güncellendi.',
            ipAddress: '127.0.0.1',
        });

        return this.getPortalIdentity();
    }

    async updateLogo(logoUrl, userId) {
        const record = await this.getSettingsRecord();

        await record.update({
            logoUrl,
            updatedBy: userId || null,
        });

        await SystemLog.create({
            level: 'info',
            message: 'Portal logosu güncellendi.',
            ipAddress: '127.0.0.1',
        });

        return this.getPortalIdentity();
    }
}

module.exports = new PortalIdentityService();
