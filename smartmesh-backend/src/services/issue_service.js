const { User, Issue, Category, SystemLog, sequelize } = require('../models');
const { Op } = require('sequelize'); // Op operatörleri için gerekli
const userService = require('./user_service');
const smartMeshAi = require('./smartmesh_ai_client');
const notificationService = require('./notification_service');
const { findSimilarOpenIssue, raisePriority } = require('./duplicate_detector');

const CATEGORY_ALIASES = [
    { needles: ['temizlik', 'çöp', 'cop', 'atık', 'atik'], fragments: ['temizlik', 'çöp', 'cop', 'atık', 'atik'] },
    { needles: ['elektrik', 'lamba', 'aydınlatma', 'aydinlatma'], fragments: ['elektrik', 'lamba', 'aydınlatma', 'aydinlatma'] },
    { needles: ['yol', 'kaldırım', 'kaldirim', 'ulaşım', 'ulasim', 'asfalt'], fragments: ['yol', 'kaldırım', 'kaldirim', 'ulaşım', 'ulasim', 'asfalt'] },
    { needles: ['park', 'bahçe', 'bahce'], fragments: ['park', 'bahçe', 'bahce'] },
    { needles: ['kanalizasyon', 'su &', 'su ve'], fragments: ['kanalizasyon'] },
];

function foldCategoryName(value) {
    return String(value || '').trim().toLocaleLowerCase('tr-TR');
}

async function resolveCategoryId(aiCategory) {
    const name = String(aiCategory || '').trim();
    const normalized = foldCategoryName(name);
    if (!name || normalized === 'belirsiz' || normalized === 'genel') {
        return null;
    }

    const categories = await Category.findAll({ attributes: ['id', 'name'] });
    const exact = categories.find((category) => foldCategoryName(category.name) === normalized);
    if (exact) return exact.id;

    const alias = CATEGORY_ALIASES.find((item) => item.needles.some((needle) => normalized.includes(needle)));
    if (alias) {
        const hit = categories.find((category) =>
            alias.fragments.some((fragment) => foldCategoryName(category.name).includes(fragment))
        );
        if (hit) return hit.id;
    }

    const [created] = await Category.findOrCreate({
        where: { name },
        defaults: { description: 'Bildirim analizinden gelen kategori' },
    });
    return created.id;
}

class IssueService {
    // Yeni arıza kaydı (imageUrl desteğiyle güncellendi)
    async createIssue(issueData, imageFile = null) {
        const { title, description, categoryId, latitude, longitude, citizenId, adressText, photoUrl } = issueData;

        if (!latitude || !longitude) {
            throw new Error('Konum bilgisi zorunludur.');
        }

        const pointLocation = {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
        };

        const similar = await findSimilarOpenIssue({ title, description, latitude, longitude });

        const issue = await Issue.create({
            title,
            description,
            citizenId,
            adressText,
            photoUrl,
            location: pointLocation,
            duplicateOfId: similar?.issue?.id || null,
            supportCount: 1,
            ...(categoryId ? { categoryId } : {}),
        });

        const categories = await Category.findAll({ attributes: ['id', 'name', 'description'] });
        const aiResult = await smartMeshAi.analyzeIssue({
            title,
            description,
            adressText,
            photoUrl,
            categories,
            imageFile,
        });

        if (aiResult) {
            const aiCategory = aiResult.aiCategory || aiResult.category || 'Belirsiz';
            const aiPriority = aiResult.aiPriority || aiResult.priority || 'medium';

            const updatePayload = {
                aiCategory,
                aiPriority,
            };

            const linkedCategoryId = aiResult.categoryId || await resolveCategoryId(aiCategory);
            if (linkedCategoryId) {
                updatePayload.categoryId = linkedCategoryId;
            }

            await issue.update(updatePayload);
        } else {
            console.warn('[IssueService] SmartMesh AI yanıt vermedi; smartmesh-ai servisinin çalıştığından emin olun (port 8001).');
            await issue.update({
                aiCategory: 'Belirsiz',
                aiPriority: 'medium',
            });
        }

        let duplicate = null;
        if (similar?.issue) {
            const nextCount = Number(similar.issue.supportCount || 1) + 1;
            const previousPriority = similar.issue.aiPriority;
            const nextPriority = raisePriority(previousPriority, nextCount);
            await similar.issue.update({
                supportCount: nextCount,
                aiPriority: nextPriority,
            });
            duplicate = {
                matchedIssueId: similar.issue.id,
                code: `SM-${similar.issue.id}`,
                supportCount: nextCount,
                similarity: Math.round(similar.score * 100),
                priority: nextPriority,
                priorityRaised: nextPriority !== previousPriority,
            };
        }

        await issue.reload();

        const citizen = await User.findByPk(citizenId, { attributes: ['name'] });
        const priorityLabel = issue.aiPriority === 'high' ? 'yüksek' : issue.aiPriority === 'low' ? 'düşük' : 'orta';

        await SystemLog.create({
            level: 'info',
            message: `Yeni bildirim oluşturuldu: SM-${issue.id} (${citizen?.name || 'Vatandaş'}) — ${smartMeshAi.NAME}: ${issue.aiCategory}, öncelik ${priorityLabel}`,
        });

        try {
            await notificationService.onIssueCreated(issue, citizen);
        } catch (err) {
            console.warn('[IssueService] Bildirim gönderilemedi:', err.message);
        }

        const enrichedIssue = await Issue.findByPk(issue.id, {
            include: [{ model: Category, attributes: ['id', 'name'] }],
        });

        return {
            issue: enrichedIssue,
            aiMeta: aiResult,
            duplicate,
        };
    }

    // Tüm arıza kayıtlarını filtreleme desteği ile listeleyen fonksiyon
    async getAllIssues(queryParams = {}) {
        const { categoryId, status, search, aiPriority, assignedWorkerId } = queryParams;
        let whereCondition = {};

        if (categoryId) {
            whereCondition.categoryId = categoryId;
        }

        if (status) {
            whereCondition.status = status;
        }

        if (aiPriority) {
            whereCondition.aiPriority = aiPriority;
        }

        if (assignedWorkerId) {
            whereCondition.assignedWorkerId = assignedWorkerId;
        }

        whereCondition.duplicateOfId = { [Op.is]: null };

        if (search && search.trim()) {
            const term = search.trim();
            const orConditions = [
                { title: { [Op.iLike]: `%${term}%` } },
                { adressText: { [Op.iLike]: `%${term}%` } },
            ];

            if (!Number.isNaN(Number(term))) {
                orConditions.push({ id: Number(term) });
            }

            whereCondition[Op.or] = orConditions;
        }

        return await Issue.findAll({
            where: whereCondition,
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email', 'phone'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email'] },
                { model: Category },
            ],
            order: [['createdAt', 'DESC']],
        });
    }

    // Id değerine göre tek arızanın detayını getiren
    async getIssueById(id) {
        const issue = await Issue.findByPk(id, {
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email', 'phone'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email', 'phone'] },
                { model: User, as: 'assignedBy', attributes: ['id', 'name', 'phone'] },
                { model: Category },
            ],
        });
        
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }
        return issue.get({ plain: true });
    }

    // Mevcut bir arıza kaydını güncelleyen
    async updateIssue(id, updateDataBody) {
        const issue = await Issue.findByPk(id);
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }

        let updateData = { ...updateDataBody };
        if (updateDataBody.latitude && updateDataBody.longitude) {
            updateData.location = {
                type: 'Point',
                coordinates: [updateDataBody.longitude, updateDataBody.latitude]
            };
        }

        const previousWorkerId = issue.assignedWorkerId;
        const previousStatus = issue.status;
        const updatedIssue = await issue.update(updateData);

        if (updateData.status === 'resolved' && previousStatus !== 'resolved') {
            await SystemLog.create({
                level: 'info',
                message: `SM-${id} bildirimi çözüldü olarak işaretlendi.`,
            });
        }

        if (previousWorkerId) {
            await userService.syncWorkerStatus(previousWorkerId);
        }
        if (updatedIssue.assignedWorkerId && updatedIssue.assignedWorkerId !== previousWorkerId) {
            await userService.syncWorkerStatus(updatedIssue.assignedWorkerId);
        } else if (updateData.status && updatedIssue.assignedWorkerId) {
            await userService.syncWorkerStatus(updatedIssue.assignedWorkerId);
        }

        return updatedIssue;
    }

    // Belirli bir ıdye sahip arıza kaydını silen
    async deleteIssue(id) {
        const issue = await Issue.findByPk(id);
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }

        const workerId = issue.assignedWorkerId;
        await issue.destroy();

        if (workerId) {
            await userService.syncWorkerStatus(workerId);
        }

        return true;
    }

    // Bir arızayı saha çalışanına atayan
    async assignIssueToWorker(id, assignedWorkerId, assignedById) {
        const issue = await Issue.findByPk(id);
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }
        
        if (issue.assignedWorkerId) {
            throw new Error('Bu görev zaten bir personele atanmış. Tekrar atama yapılamaz.');
        }

        if (issue.status !== 'pending') {
            throw new Error('Yalnızca beklemedeki görevler personele atanabilir.');
        }

        const worker = await User.findByPk(assignedWorkerId);
        if (!worker || worker.role !== 'worker') {
            throw new Error('Geçersiz çalışan ID.');
        }

        await userService.syncWorkerStatus(assignedWorkerId);
        await worker.reload();

        if (worker.workerStatus === 'busy') {
            throw new Error('Bu personel şu anda meşgul. Yeni göreve atanamaz.');
        }
        
        issue.assignedWorkerId = assignedWorkerId;
        issue.assignedById = assignedById || null;
        issue.status = 'assigned';
        await issue.save();

        const assigner = assignedById
            ? await User.findByPk(assignedById, { attributes: ['name'] })
            : null;

        await SystemLog.create({
            level: 'info',
            message: `SM-${issue.id} bildirimi ${worker.name} personeline${assigner ? ` ${assigner.name} tarafından` : ''} atandı.`,
        });

        try {
            await notificationService.onIssueAssigned(issue, worker, assigner);
        } catch (err) {
            console.warn('[IssueService] Bildirim gönderilemedi:', err.message);
        }

        await userService.syncWorkerStatus(assignedWorkerId);
        
        return await Issue.findByPk(id, {
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email', 'phone'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email', 'phone'] },
                { model: User, as: 'assignedBy', attributes: ['id', 'name', 'phone'] },
                { model: Category },
            ],
        });
    }

    async getCitizenIssueStats(citizenId) {
        const baseWhere = { citizenId };

        const total = await Issue.count({ where: baseWhere });

        const urgent = await Issue.count({
            where: {
                ...baseWhere,
                aiPriority: 'high',
                status: { [Op.ne]: 'resolved' },
            },
        });

        const ongoing = await Issue.count({
            where: {
                ...baseWhere,
                status: { [Op.in]: ['pending', 'assigned', 'in_progress'] },
            },
        });

        const completed = await Issue.count({
            where: {
                ...baseWhere,
                status: 'resolved',
            },
        });

        return { total, urgent, ongoing, completed };
    }

    async getWorkerIssueStats(workerId) {
        const baseWhere = { assignedWorkerId: workerId };

        const assigned = await Issue.count({
            where: {
                ...baseWhere,
                status: { [Op.in]: ['assigned', 'in_progress'] },
            },
        });

        const completed = await Issue.count({
            where: {
                ...baseWhere,
                status: 'resolved',
            },
        });

        const highPriority = await Issue.count({
            where: {
                ...baseWhere,
                aiPriority: 'high',
                status: { [Op.ne]: 'resolved' },
            },
        });

        const total = await Issue.count({ where: baseWhere });
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        const dayMs = 24 * 60 * 60 * 1000;
        const last24h = new Date(Date.now() - dayMs);
        const prev24h = new Date(Date.now() - 2 * dayMs);

        const assignedLast24h = await Issue.count({
            where: {
                ...baseWhere,
                updatedAt: { [Op.gte]: last24h },
            },
        });

        const assignedPrev24h = await Issue.count({
            where: {
                ...baseWhere,
                updatedAt: { [Op.gte]: prev24h, [Op.lt]: last24h },
            },
        });

        const assignedTrend = assignedLast24h - assignedPrev24h;

        return {
            assigned,
            completed,
            highPriority,
            total,
            completionRate,
            assignedTrend,
        };
    }

    async getAdminIssueStats() {
        const pending = await Issue.count({ where: { status: 'pending' } });

        const inReview = await Issue.count({
            where: {
                status: { [Op.in]: ['assigned', 'in_progress'] },
            },
        });

        const resolved = await Issue.count({ where: { status: 'resolved' } });

        const total = await Issue.count();
        const successRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
        const categoryDistribution = await this.getCategoryDistribution();
        const recentIssues = await this.getRecentIssues(4);

        return { pending, inReview, resolved, total, successRate, categoryDistribution, recentIssues };
    }

    async getRecentIssues(limit = 4) {
        return await Issue.findAll({
            include: [
                { model: Category, attributes: ['id', 'name'] },
                { model: User, as: 'citizen', attributes: ['id', 'name'] },
            ],
            order: [['createdAt', 'DESC']],
            limit,
        });
    }

    async getCategoryDistribution() {
        const issues = await Issue.findAll({
            attributes: ['categoryId'],
            include: [{ model: Category, attributes: ['id', 'name'] }],
        });

        const countMap = {};

        issues.forEach((issue) => {
            const categoryId = issue.categoryId ?? 'uncategorized';
            const name = issue.Category?.name || 'Kategorisiz';

            if (!countMap[categoryId]) {
                countMap[categoryId] = { categoryId, name, count: 0 };
            }
            countMap[categoryId].count += 1;
        });

        const total = issues.length;

        return Object.values(countMap)
            .map((item) => ({
                ...item,
                percent: total > 0 ? Math.round((item.count / total) * 100) : 0,
            }))
            .sort((a, b) => b.count - a.count);
    }

    async getIssuesByCitizen(citizenId) {
        return await Issue.findAll({
            where: { citizenId },
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email', 'phone'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email'] },
                { model: Category },
            ],
            order: [['createdAt', 'DESC']],
        });
    }

    async getIssuesByWorker(workerId) {
        const normalizedWorkerId = Number(workerId);
        return await Issue.findAll({
            where: { assignedWorkerId: normalizedWorkerId },
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email', 'phone'] },
                { model: Category },
            ],
            order: [
                [
                    sequelize.literal(
                        "CASE status WHEN 'assigned' THEN 0 WHEN 'in_progress' THEN 1 WHEN 'pending' THEN 2 ELSE 3 END"
                    ),
                    'ASC',
                ],
                ['createdAt', 'DESC'],
            ],
        });
    }

    async assertWorkerOwnsIssue(issueId, workerId) {
        const issue = await Issue.findByPk(issueId);
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }
        if (Number(issue.assignedWorkerId) !== Number(workerId)) {
            throw new Error('Bu göreve erişim yetkiniz yok.');
        }
        return issue;
    }

    async startIssueProgress(issueId, workerId) {
        const issue = await this.assertWorkerOwnsIssue(issueId, workerId);

        if (issue.status === 'resolved') {
            throw new Error('Tamamlanmış görev tekrar işleme alınamaz.');
        }
        if (issue.status === 'in_progress') {
            throw new Error('Görev zaten işlemde.');
        }
        if (!['assigned', 'pending'].includes(issue.status)) {
            throw new Error('Yalnızca atanmış görevler işleme alınabilir.');
        }

        await issue.update({ status: 'in_progress' });

        const worker = await User.findByPk(workerId, { attributes: ['name'] });
        await SystemLog.create({
            level: 'info',
            message: `SM-${issueId} görevi ${worker?.name || 'Personel'} tarafından işleme alındı.`,
        });

        try {
            await notificationService.onIssueInProgress(issue, worker);
        } catch (err) {
            console.warn('[IssueService] Bildirim gönderilemedi:', err.message);
        }

        await userService.syncWorkerStatus(workerId);

        return await this.getIssueById(issueId);
    }

    async completeIssue(issueId, workerId, { resolutionNotes, resolutionPhotoUrl }) {
        const issue = await this.assertWorkerOwnsIssue(issueId, workerId);

        if (issue.status === 'resolved') {
            throw new Error('Görev zaten tamamlanmış.');
        }
        if (!['assigned', 'in_progress', 'pending'].includes(issue.status)) {
            throw new Error('Bu görev tamamlanamaz.');
        }
        if (!resolutionNotes?.trim()) {
            throw new Error('Tamamlama açıklaması zorunludur.');
        }
        if (!resolutionPhotoUrl) {
            throw new Error('Tamamlama fotoğrafı zorunludur.');
        }

        await issue.update({
            status: 'resolved',
            resolutionNotes: resolutionNotes.trim(),
            resolutionPhotoUrl,
        });

        const worker = await User.findByPk(workerId, { attributes: ['name'] });
        await SystemLog.create({
            level: 'info',
            message: `SM-${issueId} görevi ${worker?.name || 'Personel'} tarafından tamamlandı.`,
        });

        try {
            await notificationService.onIssueResolved(issue, worker);
        } catch (err) {
            console.warn('[IssueService] Bildirim gönderilemedi:', err.message);
        }

        await userService.syncWorkerStatus(workerId);

        return await this.getIssueById(issueId);
    }

    async getWeeklyIssueTrends() {
        const fourWeeksAgo = new Date();
        fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

        const issues = await Issue.findAll({
            where: {
                createdAt: { [Op.gte]: fourWeeksAgo },
            },
            attributes: ['createdAt'],
        });

        const buckets = [0, 0, 0, 0];
        const now = Date.now();

        issues.forEach((issue) => {
            const ageMs = now - new Date(issue.createdAt).getTime();
            const weeksAgo = Math.floor(ageMs / (7 * 24 * 60 * 60 * 1000));
            const index = Math.min(3, Math.max(0, 3 - weeksAgo));
            buckets[index] += 1;
        });

        const max = Math.max(...buckets, 1);

        return buckets.map((count, index) => ({
            week: `H${index + 1}`,
            count,
            height: Math.max(8, Math.round((count / max) * 100)),
        }));
    }

    async getSuperAdminStats() {
        const adminStats = await this.getAdminIssueStats();

        const urgentAlerts = await Issue.count({
            where: {
                aiPriority: 'high',
                status: { [Op.ne]: 'resolved' },
            },
        });

        const pendingTasks = await Issue.count({
            where: {
                status: { [Op.in]: ['pending', 'assigned', 'in_progress'] },
            },
        });

        const totalWorkers = await User.count({ where: { role: 'worker' } });
        const availableWorkers = await User.count({
            where: { role: 'worker', workerStatus: 'available' },
        });
        const busyWorkers = await User.count({
            where: { role: 'worker', workerStatus: 'busy' },
        });

        const totalUsers = await User.count();
        const totalAdmins = await User.count({ where: { role: 'admin' } });
        const totalCitizens = await User.count({ where: { role: 'citizen' } });
        const totalSuperAdmins = await User.count({ where: { role: 'super_admin' } });

        const recentIssues = await this.getRecentIssues(4);
        const weeklyTrend = await this.getWeeklyIssueTrends();

        return {
            urgentAlerts,
            systemHealth: adminStats.successRate,
            pendingTasks,
            pending: adminStats.pending,
            inReview: adminStats.inReview,
            resolved: adminStats.resolved,
            totalIssues: adminStats.total,
            fieldTeams: {
                total: totalWorkers,
                available: availableWorkers,
                busy: busyWorkers,
            },
            users: {
                total: totalUsers,
                admins: totalAdmins,
                superAdmins: totalSuperAdmins,
                citizens: totalCitizens,
                workers: totalWorkers,
            },
            categoryDistribution: adminStats.categoryDistribution,
            recentIssues,
            weeklyTrend,
        };
    }
    
}

module.exports = new IssueService();