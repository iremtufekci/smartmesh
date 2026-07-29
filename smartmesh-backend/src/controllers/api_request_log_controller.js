const apiRequestLogService = require('../services/api_request_log_services');

exports.getApiRequestLogs = async (req, res) => {
    try {
        const logs = await apiRequestLogService.getAllLogs();
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ hata: 'API logları getirilemedi: ' + error.message });
    }
};