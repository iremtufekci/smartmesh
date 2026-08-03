const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth_controller');

router.post('/login', authController.login);
router.post('/register', authController.register);

// Yeni eklenen test giriş rotası (Rol parametresi alır: citizen, admin vb.)
router.post('/test-login/:role', authController.testLogin);

module.exports = router;