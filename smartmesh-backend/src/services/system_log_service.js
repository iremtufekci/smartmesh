const { SystemLog } = require('../models');
const { Op } = require('sequelize');

const MODULE_PATTERNS = {
    auth: ['giriş', 'şifre', 'askı', 'kimlik', 'oturum'],
    field_ops: ['bildirim', 'personel', 'atandı', 'çözüldü', 'sm-'],
    database: ['veritabanı', 'database', 'replika', 'sorgu'],
};

const detectModule = (message = '') => {
    const text = message.toLowerCase();

    if (MODULE_PATTERNS.auth.some((term) => text.includes(term))) return 'auth';
    if (MODULE_PATTERNS.field_ops.some((term) => text.includes(term))) return 'field_ops';
    if (MODULE_PATTERNS.database.some((term) => text.includes(term))) return 'database';

    return 'sys';
};

class SystemLogService {
    async getAllLogs(filters = {}) {
        const { limit, level, search, dateFrom, module } = filters;
        const where = {};

        if (level) {
            where.level = level;
        }

        if (search?.trim()) {
            where.message = { [Op.iLike]: `%${search.trim()}%` };
        }

        if (dateFrom) {
            where.createdAt = { [Op.gte]: new Date(dateFrom) };
        }

        const options = {
            where,
            order: [['createdAt', 'DESC']],
        };

        const parsedLimit = Number(limit);
        if (parsedLimit > 0) {
            options.limit = parsedLimit;
        }

        let logs = await SystemLog.findAll(options);

        if (module && module !== 'all') {
            logs = logs.filter((log) => detectModule(log.message) === module);
        }

        return logs;
    }
}

module.exports = new SystemLogService();
