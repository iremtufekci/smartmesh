const systemLogService = require('../services/system_log_service');

exports.getAllSystemLogs = async (req, res) => {
    try {
        const logs = await systemLogService.getAllLogs({
            limit: req.query.limit,
            level: req.query.level,
            search: req.query.search,
            dateFrom: req.query.dateFrom,
            module: req.query.module,
        });
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Sistem logları getirilirken hata oluştu: ' + error.message });
    }
};