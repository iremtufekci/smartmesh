const { ApiRequestLog } = require('../models');

class ApiRequestLogService {
    // Tüm API istek loglarını getiren fonksiyon
    async getAllLogs() {
        return await ApiRequestLog.findAll({ order: [['createdAt', 'DESC']] });
    }
}
module.exports = new ApiRequestLogService();    
