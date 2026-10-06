const { Notification, User } = require('../models');

const parseMetadata = (value) => {
    if (!value) return {};
    try {
        return JSON.parse(value);
    } catch {
        return {};
    }
};

class NotificationService {
    async createNotification({ userId, type, title, body, issueId = null, metadata = {} }) {
        const user = await User.findByPk(userId, { attributes: ['id', 'notifyPush'] });
        if (!user) return null;

        return Notification.create({
            userId,
            type,
            title,
            body,
            issueId,
            metadata: JSON.stringify(metadata),
        });
    }

    async notifyUsers(userIds, payload) {
        const uniqueIds = [...new Set(userIds.filter(Boolean))];
        await Promise.all(uniqueIds.map((userId) => this.createNotification({ ...payload, userId })));
    }

    async notifyAdmins(payload) {
        const admins = await User.findAll({
            where: { role: 'admin', accountStatus: 'active' },
            attributes: ['id'],
        });
        await this.notifyUsers(
            admins.map((admin) => admin.id),
            payload
        );
    }

    async onIssueCreated(issue, citizen) {
        const code = `SM-${issue.id}`;
        const citizenName = citizen?.name || 'Vatandaş';

        await this.createNotification({
            userId: issue.citizenId,
            type: 'issue_received',
            title: 'Bildiriminiz Alındı',
            body: `${code} numaralı bildiriminiz sisteme kaydedildi ve inceleme sürecine alındı.`,
            issueId: issue.id,
            metadata: { status: 'pending', issueCode: code },
        });

        await this.notifyAdmins({
            type: 'issue_new',
            title: 'Yeni Vatandaş Bildirimi',
            body: `${citizenName} yeni bir bildirim oluşturdu: ${issue.title} (${code}).`,
            issueId: issue.id,
            metadata: { status: 'pending', issueCode: code, citizenId: issue.citizenId },
        });
    }

    async onIssueAssigned(issue, worker, assigner) {
        const code = `SM-${issue.id}`;
        const workerName = worker?.name || 'Personel';
        const assignerName = assigner?.name || 'Admin';

        await this.createNotification({
            userId: issue.citizenId,
            type: 'issue_assigned',
            title: 'Bildiriminiz İşleme Alındı',
            body: `${code} numaralı bildiriminiz ${workerName} personeline atandı.`,
            issueId: issue.id,
            metadata: { status: 'assigned', issueCode: code, workerId: worker?.id },
        });

        if (worker?.id) {
            await this.createNotification({
                userId: worker.id,
                type: 'task_assigned',
                title: 'Yeni Görev Atandı',
                body: `${assignerName} size ${code} numaralı görevi atadı: ${issue.title}.`,
                issueId: issue.id,
                metadata: { status: 'assigned', issueCode: code },
            });
        }
    }

    async onIssueInProgress(issue, worker) {
        const code = `SM-${issue.id}`;
        const workerName = worker?.name || 'Saha personeli';

        await this.createNotification({
            userId: issue.citizenId,
            type: 'issue_in_progress',
            title: 'Müdahale Başladı',
            body: `${code} numaralı bildiriminiz için ${workerName} sahada müdahaleye başladı.`,
            issueId: issue.id,
            metadata: { status: 'in_progress', issueCode: code, workerId: worker?.id },
        });
    }

    async onIssueResolved(issue, worker) {
        const code = `SM-${issue.id}`;
        const workerName = worker?.name || 'Saha personeli';

        await this.createNotification({
            userId: issue.citizenId,
            type: 'issue_resolved',
            title: 'Bildiriminiz Tamamlandı',
            body: `${code} numaralı bildiriminiz ${workerName} tarafından çözüldü olarak işaretlendi.`,
            issueId: issue.id,
            metadata: { status: 'resolved', issueCode: code, workerId: worker?.id },
        });

        if (worker?.id) {
            await this.createNotification({
                userId: worker.id,
                type: 'task_completed',
                title: 'Görev Tamamlandı',
                body: `${code} numaralı görevi başarıyla tamamladınız.`,
                issueId: issue.id,
                metadata: { status: 'resolved', issueCode: code },
            });
        }
    }

    async getUserNotifications(userId, { limit = 30, unreadOnly = false } = {}) {
        const where = { userId };
        if (unreadOnly) {
            where.readAt = null;
        }

        const notifications = await Notification.findAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: Math.min(Number(limit) || 30, 100),
        });

        return notifications.map((item) => ({
            id: item.id,
            type: item.type,
            title: item.title,
            body: item.body,
            issueId: item.issueId,
            readAt: item.readAt,
            metadata: parseMetadata(item.metadata),
            createdAt: item.createdAt,
            isRead: Boolean(item.readAt),
        }));
    }

    async getUnreadCount(userId) {
        return Notification.count({
            where: { userId, readAt: null },
        });
    }

    async markAsRead(notificationId, userId) {
        const notification = await Notification.findOne({
            where: { id: notificationId, userId },
        });
        if (!notification) {
            throw new Error('Bildirim bulunamadı.');
        }
        if (!notification.readAt) {
            await notification.update({ readAt: new Date() });
        }
        return notification;
    }

    async markAllAsRead(userId) {
        await Notification.update(
            { readAt: new Date() },
            { where: { userId, readAt: null } }
        );
        return true;
    }
}

module.exports = new NotificationService();
