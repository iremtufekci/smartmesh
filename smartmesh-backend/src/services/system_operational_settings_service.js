const { Op } = require('sequelize');
const { SystemOperationalSettings, SystemLog } = require('../models');

const DEFAULTS = {
    mfaRequired: true,
    sessionTimeoutMinutes: 30,
    aiThresholdPercent: 85,
    emergencyTriggers: JSON.stringify(['Deprem', 'Sel', 'Yangın']),
    logArchivePolicy: 'KVKK/GDPR',
    sensitiveDataMasking: true,
    autoBackupTime: '04:00',
};

const SESSION_TIMEOUT_OPTIONS = [15, 30, 45, 60, 120];
const ALLOWED_TRIGGERS = ['Deprem', 'Sel', 'Yangın', 'Fırtına', 'Kaza', 'Güvenlik'];

const parseTriggers = (value) => {
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
        return ['Deprem', 'Sel', 'Yangın'];
    }
};

class SystemOperationalSettingsService {
    async ensureDefaults() {
        const count = await SystemOperationalSettings.count();
        if (count === 0) {
            await SystemOperationalSettings.create(DEFAULTS);
        }
    }

    async countFailedSuperAdminLogins24h() {
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

        return SystemLog.count({
            where: {
                level: 'error',
                createdAt: { [Op.gte]: since },
                message: {
                    [Op.or]: [
                        { [Op.iLike]: '%süper admin%' },
                        { [Op.iLike]: '%super admin%' },
                    ],
                },
            },
        });
    }

    async getOperationalSettings() {
        await this.ensureDefaults();

        const settings = await SystemOperationalSettings.findOne({
            order: [['id', 'ASC']],
        });

        const emergencyTriggers = parseTriggers(settings.emergencyTriggers);
        const failedSuperAdminLogins24h = await this.countFailedSuperAdminLogins24h();

        return {
            settings: {
                mfaRequired: settings.mfaRequired,
                sessionTimeoutMinutes: settings.sessionTimeoutMinutes,
                aiThresholdPercent: settings.aiThresholdPercent,
                emergencyTriggers,
                failedSuperAdminLogins24h,
                updatedAt: settings.updatedAt,
            },
            compliance: {
                logArchivePolicy: settings.logArchivePolicy,
                sensitiveDataMasking: settings.sensitiveDataMasking,
                autoBackupTime: settings.autoBackupTime,
            },
            options: {
                sessionTimeoutMinutes: SESSION_TIMEOUT_OPTIONS,
                emergencyTriggers: ALLOWED_TRIGGERS,
            },
        };
    }

    async updateOperationalSettings(payload, userId) {
        await this.ensureDefaults();

        const settings = await SystemOperationalSettings.findOne({
            order: [['id', 'ASC']],
        });

        const updateData = { updatedBy: userId || null };

        if (payload.mfaRequired !== undefined) {
            updateData.mfaRequired = Boolean(payload.mfaRequired);
        }

        if (payload.sessionTimeoutMinutes !== undefined) {
            const sessionTimeoutMinutes = Number(payload.sessionTimeoutMinutes);
            if (!SESSION_TIMEOUT_OPTIONS.includes(sessionTimeoutMinutes)) {
                throw new Error('Geçersiz oturum zaman aşımı.');
            }
            updateData.sessionTimeoutMinutes = sessionTimeoutMinutes;
        }

        if (payload.aiThresholdPercent !== undefined) {
            const aiThresholdPercent = Number(payload.aiThresholdPercent);
            if (!Number.isInteger(aiThresholdPercent) || aiThresholdPercent < 50 || aiThresholdPercent > 100) {
                throw new Error('AI eşiği 50-100 arasında olmalıdır.');
            }
            updateData.aiThresholdPercent = aiThresholdPercent;
        }

        if (payload.emergencyTriggers !== undefined) {
            if (!Array.isArray(payload.emergencyTriggers) || payload.emergencyTriggers.length === 0) {
                throw new Error('En az bir acil durum tetikleyicisi seçilmelidir.');
            }

            const sanitized = payload.emergencyTriggers
                .map((item) => String(item).trim())
                .filter(Boolean);

            const invalid = sanitized.filter((item) => !ALLOWED_TRIGGERS.includes(item));
            if (invalid.length > 0) {
                throw new Error(`Geçersiz tetikleyici: ${invalid.join(', ')}`);
            }

            updateData.emergencyTriggers = JSON.stringify(sanitized);
        }

        if (payload.logArchivePolicy !== undefined) {
            const policy = String(payload.logArchivePolicy).trim();
            if (!policy) {
                throw new Error('Log arşivleme politikası zorunludur.');
            }
            updateData.logArchivePolicy = policy;
        }

        if (payload.sensitiveDataMasking !== undefined) {
            updateData.sensitiveDataMasking = Boolean(payload.sensitiveDataMasking);
        }

        if (payload.autoBackupTime !== undefined) {
            const autoBackupTime = String(payload.autoBackupTime).trim();
            if (!/^\d{2}:\d{2}$/.test(autoBackupTime)) {
                throw new Error('Oto-yedekleme saati HH:MM formatında olmalıdır.');
            }
            updateData.autoBackupTime = autoBackupTime;
        }

        await settings.update(updateData);

        await SystemLog.create({
            level: 'info',
            message: 'Operasyonel sistem ayarları güncellendi.',
            ipAddress: '127.0.0.1',
        });

        return this.getOperationalSettings();
    }
}

module.exports = new SystemOperationalSettingsService();
