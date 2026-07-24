const { ApiRequestLog } = require('../models');

exports.getApiRequestLogs = async (req, res) => {
    try {
        const logs = await ApiRequestLog.findAll({ order: [['createdAt', 'DESC']] });
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ hata: 'API logları getirilemedi: ' + error.message });
    }
};