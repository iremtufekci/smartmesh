const express = require('express');
const app = express();

// Middleware: Gelen JSON verilerini okuyabilmek için
app.use(express.json());

// Rotaları (Routers) Dahil Et (Dosya adlarındaki _routers uzantısına ve src içinde olmalarına dikkat edildi)
const authRoutes = require('./routes/auth_routers');
const userRoutes = require('./routes/user_routers');
const issueRoutes = require('./routes/issue_routers');
const categoryRoutes = require('./routes/category_routers');
const systemLogRoutes = require('./routes/system_log_routers');
const apiRequestLogRoutes = require('./routes/api_request_log_routers');

// Rotaları API Uç Noktalarına Bağla
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/system-logs', systemLogRoutes);
app.use('/api/api-logs', apiRequestLogRoutes);

// Test Rotası
app.get('/', (req, res) => {
    res.send('Belediye Arıza Takip Sistemi API Çalışıyor!');
});

module.exports = app;