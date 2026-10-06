const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const app = express();

const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(null, true);
    },
    credentials: true,
}));
// 1. Güvenlik Başlıkları (Helmet) — upload görsellerinin frontend'den yüklenmesi için cross-origin
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// 2. Rate Limiting (Aynı IP'den kısa sürede çok fazla istek atılmasını engeller)
const isProduction = process.env.NODE_ENV === 'production';
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isProduction ? 200 : 2000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, hata: 'Çok fazla istek gönderildi, lütfen daha sonra tekrar deneyin.' },
});
app.use('/api/', limiter);

// Middleware'ler
const requestLogger = require('./middlewares/logger_middleware');
const errorHandler = require('./middlewares/error_middleware');

// Gelen JSON verilerini okuyabilmek için
app.use(express.json());

// Uploads klasörünü dış dünyaya açıyoruz
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// İstek loglama middleware'i (Tüm gelen istekleri yakalayıp veritabanına loglar)
app.use(requestLogger);

// Rotaları (Routers) Dahil Et
const authRoutes = require('./routes/auth_routers');
const userRoutes = require('./routes/user_routers');
const issueRoutes = require('./routes/issue_routers');
const categoryRoutes = require('./routes/category_routers');
const systemLogRoutes = require('./routes/system_log_routers');
const systemRoutes = require('./routes/system_routers');
const apiRequestLogRoutes = require('./routes/api_request_log_routers');
const notificationRoutes = require('./routes/notification_routers');

// Rotaları API Uç Noktalarına Bağla
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/system-logs', systemLogRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/api-logs', apiRequestLogRoutes);
app.use('/api/notifications', notificationRoutes);

// Test Rotası
app.get('/', (req, res) => {
    res.send('Belediye Arıza Takip Sistemi API Çalışıyor!');
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ ok: true, service: 'smartmesh-backend' });
});

// Bulunamayan rotalar için 404 middleware (Hata yakalayıcıdan hemen önce olmalı)
app.use((req, res, next) => {
    const error = new Error(`Aradığınız adres bulunamadı: ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

// Global Hata Yakalayıcı (Tüm rotalardan ve 404'ten sonra EN SONA eklenmelidir!)
app.use(errorHandler);

module.exports = app;