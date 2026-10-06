const express = require('express');
const router = express.Router();
const userController = require('../controllers/user_controller');
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware');

// Tüm kullanıcıları listeleme -> Sadece 'admin' görebilir
router.get('/', verifyToken, verifyRole('admin', 'super_admin'), userController.getAllUsers);

// Saha personeli listesi -> admin ve super_admin
router.get('/workers', verifyToken, verifyRole('admin', 'super_admin'), userController.getWorkers);

// Belediye admin listesi -> super_admin
router.get('/admins', verifyToken, verifyRole('super_admin'), userController.getAdmins);

// Admin hesap durumu güncelleme -> super_admin
router.patch('/admins/:id/account-status', verifyToken, verifyRole('super_admin'), userController.updateAdminAccountStatus);

// Admin yetkisini kaldırma -> super_admin
router.patch('/admins/:id/revoke-admin', verifyToken, verifyRole('super_admin'), userController.revokeAdminPrivileges);

// Personel ve vatandaş listesi -> super_admin
router.get('/managed', verifyToken, verifyRole('super_admin'), userController.getManagedUsers);

// Personel / vatandaş hesap durumu -> super_admin
router.patch('/managed/:id/account-status', verifyToken, verifyRole('super_admin'), userController.updateManagedUserAccountStatus);

// Personel / vatandaş admin yapma -> super_admin
router.patch('/managed/:id/promote-admin', verifyToken, verifyRole('super_admin'), userController.promoteManagedUserToAdmin);

// Süper admin kullanıcı profili (admin / personel / vatandaş) -> super_admin
router.get('/super-admin/:id/profile', verifyToken, verifyRole('super_admin'), userController.getSuperAdminUserProfile);

// Personel canlı konum güncelleme
router.patch('/me/location', verifyToken, verifyRole('worker'), userController.updateMyLocation);
router.patch('/me/profile', verifyToken, userController.updateMyProfile);
router.patch('/me/password', verifyToken, userController.changeMyPassword);
router.patch('/me/deactivate', verifyToken, userController.deactivateMyAccount);

// ID'ye göre kullanıcı detayı -> Giriş yapmış olmak şart
router.get('/:id', verifyToken, userController.getUserById);

// Yeni kullanıcı oluşturma (Eğer admin panelinden kullanıcı ekleniyorsa) -> Sadece 'admin' yapabilir
router.post('/', verifyToken, verifyRole('admin'), userController.createUser);

// Kullanıcı güncelleme -> Giriş yapmış olmak şart
router.put('/:id', verifyToken, userController.updateUser);

// Kullanıcı silme -> Sadece 'admin' silebilir
router.delete('/:id', verifyToken, verifyRole('admin'), userController.deleteUser);

module.exports = router;