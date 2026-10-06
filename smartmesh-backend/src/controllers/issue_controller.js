const issueService = require('../services/issue_service');
const navigationService = require('../services/navigation_service');

// Yeni arıza kaydı oluşturan fonksiyon (Multer Desteği Eklendi)
exports.createIssue = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ hata: 'Görsel yüklemek zorunludur.' });
        }

        const { title, description, categoryId, latitude, longitude, adressText } = req.body;

        if (!title?.trim()) {
            return res.status(400).json({ hata: 'Başlık zorunludur.' });
        }
        if (!description?.trim()) {
            return res.status(400).json({ hata: 'Açıklama zorunludur.' });
        }
        if (!adressText?.trim()) {
            return res.status(400).json({ hata: 'Adres girmek zorunludur.' });
        }
        if (!latitude || !longitude) {
            return res.status(400).json({ hata: 'Haritadan konum seçmek zorunludur.' });
        }

        const issueData = {
            title: title.trim(),
            description: description.trim(),
            latitude,
            longitude,
            adressText: adressText.trim(),
            citizenId: req.user.id,
            photoUrl: `/uploads/${req.file.filename}`,
        };

        if (categoryId) {
            issueData.categoryId = categoryId;
        }

        const { issue: newIssue, aiMeta, duplicate } = await issueService.createIssue(issueData, req.file);

        const priorityLabels = { low: 'Düşük', medium: 'Orta', high: 'Yüksek' };

        res.status(201).json({
            mesaj: 'Arıza başarıyla oluşturuldu!',
            issue: newIssue,
            smartMeshAi: {
                source: aiMeta?.source || 'SmartMesh AI',
                engine: aiMeta?.engine || 'groq',
                category: newIssue.aiCategory,
                priority: newIssue.aiPriority,
                priorityLabel: priorityLabels[newIssue.aiPriority] || 'Orta',
                reason: aiMeta?.reason || null,
            },
            duplicate,
        });
    } catch (error) {
        next(error);
    }
};

// Tüm arıza kayıtlarını listeleyen fonksiyon (Filtreleme Desteği Eklendi)
exports.getAllIssues = async (req, res, next) => {
    try {
        // req.query parametrelerini service katmanına iletiyoruz (Örn: ?categoryId=1)
        const issues = await issueService.getAllIssues(req.query);
        res.status(200).json(issues);
    } catch (error) {
        next(error);
    }
};

// ID değerine göre tek bir arızanın detayını getiren fonksiyon
exports.getIssueById = async (req, res, next) => {
    try {
        const issue = await issueService.getIssueById(req.params.id);
        res.status(200).json(issue);
    } catch (error) {
        next(error);
    }
};

// Mevcut bir arıza kaydını güncelleyen fonksiyon
exports.updateIssue = async (req, res, next) => {
    try {
        const updatedIssue = await issueService.updateIssue(req.params.id, req.body);
        res.status(200).json({ mesaj: 'Arıza başarıyla güncellendi!', issue: updatedIssue });
    } catch (error) {
        next(error);
    }
};

// Belirli bir ID'ye sahip arıza kaydını silen fonksiyon
exports.deleteIssue = async (req, res, next) => {
    try {
        await issueService.deleteIssue(req.params.id);
        res.status(200).json({ mesaj: 'Arıza başarıyla silindi.' });
    } catch (error) {
        next(error);
    }
};

// Bir arızayı saha çalışanına (worker) atayan fonksiyon
exports.assignIssueToWorker = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { assignedWorkerId } = req.body;
        
        const updatedIssue = await issueService.assignIssueToWorker(
            id,
            assignedWorkerId,
            req.user.id
        );
        
        res.status(200).json({ mesaj: 'Arıza başarıyla çalışana atandı.', issue: updatedIssue });
    } catch (error) {
        next(error);
    }
};

exports.getMyIssueStats = async (req, res, next) => {
    try {
        const stats =
            req.user.role === 'worker'
                ? await issueService.getWorkerIssueStats(req.user.id)
                : await issueService.getCitizenIssueStats(req.user.id);
        res.status(200).json(stats);
    } catch (error) {
        next(error);
    }
};

exports.getMyIssues = async (req, res, next) => {
    try {
        const userId = Number(req.user.id);

        if (req.user.role === 'worker') {
            const issues = await issueService.getIssuesByWorker(userId);
            return res.status(200).json(issues);
        }

        const issues = await issueService.getIssuesByCitizen(userId);
        res.status(200).json(issues);
    } catch (error) {
        next(error);
    }
};

exports.getAdminIssueStats = async (req, res, next) => {
    try {
        const stats = await issueService.getAdminIssueStats();
        res.status(200).json(stats);
    } catch (error) {
        next(error);
    }
};

exports.getSuperAdminStats = async (req, res, next) => {
    try {
        const stats = await issueService.getSuperAdminStats();
        res.status(200).json(stats);
    } catch (error) {
        next(error);
    }
};

exports.getSuperAdminRecentIssues = async (req, res, next) => {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 4, 1), 20);
        const issues = await issueService.getRecentIssues(limit);
        res.status(200).json(issues);
    } catch (error) {
        next(error);
    }
};

exports.startIssueProgress = async (req, res, next) => {
    try {
        const issue = await issueService.startIssueProgress(req.params.id, req.user.id);
        res.status(200).json({ mesaj: 'Görev işleme alındı.', issue });
    } catch (error) {
        next(error);
    }
};

exports.completeIssue = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ hata: 'Tamamlama fotoğrafı zorunludur.' });
        }

        const { resolutionNotes } = req.body;
        const issue = await issueService.completeIssue(req.params.id, req.user.id, {
            resolutionNotes,
            resolutionPhotoUrl: `/uploads/${req.file.filename}`,
        });

        res.status(200).json({ mesaj: 'Görev tamamlandı.', issue });
    } catch (error) {
        next(error);
    }
};

exports.getIssueNavigation = async (req, res, next) => {
    try {
        const issue = await issueService.getIssueById(req.params.id);

        if (req.user.role === 'worker' && Number(issue.assignedWorkerId) !== Number(req.user.id)) {
            return res.status(403).json({ hata: 'Bu göreve erişim yetkiniz yok.' });
        }

        const navigation = await navigationService.getIssueNavigation(
            req.params.id,
            req.user.id,
            { latitude: req.query.lat, longitude: req.query.lng }
        );

        res.status(200).json(navigation);
    } catch (error) {
        next(error);
    }
};