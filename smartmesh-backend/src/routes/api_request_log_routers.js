const express = require('express');
const router = express.Router();
const apiRequestLogController = require('../controllers/api_request_log_controller');
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware'); // Güvenlik middleware'lerini dahil ettik

// API istek loglarını listeleme -> Sadece 'admin' erişebilir
router.get('/', verifyToken, verifyRole('admin'), apiRequestLogController.getApiRequestLogs);

module.exports = router;