const { SystemLog } = require('../models');

class SystemLogService {
    async getAllLogs() {
        return await SystemLog.findAll({
            order: [['createdAt', 'DESC']]
        });
    }
}

module.exports = new SystemLogService();