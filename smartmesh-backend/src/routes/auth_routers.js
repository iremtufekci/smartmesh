const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth_controller');
const { verifyToken } = require('../middlewares/auth_middleware');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/me', verifyToken, authController.getMe);

// Yeni eklenen test giriş rotası (Rol parametresi alır: citizen, admin vb.)
router.post('/test-login/:role', authController.testLogin);

module.exports = router;