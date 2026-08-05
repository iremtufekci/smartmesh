const express = require('express');
const router = express.Router();
const systemLogController = require('../controllers/system_log_controller');
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware'); // Güvenlik middleware'lerini dahil ettik

// Sistem loglarını listeleme -> Sadece 'admin' erişebilir
router.get('/', verifyToken, verifyRole('admin', 'super_admin'), systemLogController.getAllSystemLogs);

module.exports = router;