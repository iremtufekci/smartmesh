const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification_controller');
const { verifyToken } = require('../middlewares/auth_middleware');

router.get('/', verifyToken, notificationController.getMyNotifications);
router.get('/unread-count', verifyToken, notificationController.getUnreadCount);
router.patch('/read-all', verifyToken, notificationController.markAllAsRead);
router.patch('/:id/read', verifyToken, notificationController.markAsRead);

module.exports = router;
