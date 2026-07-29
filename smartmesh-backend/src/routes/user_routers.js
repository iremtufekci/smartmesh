const express = require('express');
const router = express.Router();
const userController = require('../controllers/user_controller');
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware');

// Tüm kullanıcıları listeleme -> Sadece 'admin' görebilir
router.get('/', verifyToken, verifyRole('admin'), userController.getAllUsers);

// ID'ye göre kullanıcı detayı -> Giriş yapmış olmak şart
router.get('/:id', verifyToken, userController.getUserById);

// Yeni kullanıcı oluşturma (Eğer admin panelinden kullanıcı ekleniyorsa) -> Sadece 'admin' yapabilir
router.post('/', verifyToken, verifyRole('admin'), userController.createUser);

// Kullanıcı güncelleme -> Giriş yapmış olmak şart
router.put('/:id', verifyToken, userController.updateUser);

// Kullanıcı silme -> Sadece 'admin' silebilir
router.delete('/:id', verifyToken, verifyRole('admin'), userController.deleteUser);

module.exports = router;