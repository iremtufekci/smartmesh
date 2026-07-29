// src/middlewares/logger_middleware.js
const { ApiRequestLog } = require('../models');

const requestLogger = async (req, res, next) => {
    const start = Date.now();

    res.on('finish', async () => {
        const duration = Date.now() - start;
        try {
            await ApiRequestLog.create({
                method: req.method,
                endpoint: req.originalUrl, // <-- 'url' yerine 'endpoint' yaptık
                ipAddress: req.ip || req.connection.remoteAddress || '127.0.0.1',
                statusCode: res.statusCode,
                responseTime: duration
            });
            console.log('--- Log veritabanına başarıyla yazıldı!');
        } catch (logError) {
            console.error('LOG KAYDEDİLİRKEN HATA OLUŞTU:', logError.message);
        }
    });

    next();
};

module.exports = requestLogger;