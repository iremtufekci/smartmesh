const systemLogService = require('../services/system_log_service');

exports.getAllSystemLogs = async (req, res) => {
    try {
        const logs = await systemLogService.getAllLogs();
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Sistem logları getirilirken hata oluştu: ' + error.message });
    }
};