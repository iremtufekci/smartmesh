const notificationService = require('../services/notification_service');

exports.getMyNotifications = async (req, res) => {
    try {
        const limit = req.query.limit;
        const unreadOnly = req.query.unreadOnly === 'true';
        const notifications = await notificationService.getUserNotifications(req.user.id, {
            limit,
            unreadOnly,
        });
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ error: 'Bildirimler yüklenemedi.' });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const count = await notificationService.getUnreadCount(req.user.id);
        res.status(200).json({ count });
    } catch (error) {
        res.status(500).json({ error: 'Okunmamış bildirim sayısı alınamadı.' });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        await notificationService.markAsRead(req.params.id, req.user.id);
        res.status(200).json({ mesaj: 'Bildirim okundu olarak işaretlendi.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        await notificationService.markAllAsRead(req.user.id);
        res.status(200).json({ mesaj: 'Tüm bildirimler okundu olarak işaretlendi.' });
    } catch (error) {
        res.status(500).json({ error: 'Bildirimler güncellenemedi.' });
    }
};
