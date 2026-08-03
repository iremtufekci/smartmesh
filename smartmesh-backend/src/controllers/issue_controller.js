const issueService = require('../services/issue_service');

// Yeni arıza kaydı oluşturan fonksiyon (Multer Desteği Eklendi)
exports.createIssue = async (req, res, next) => {
    try {
        // Form-data ile gelen metinsel veriler ve dosya bilgisi
        const issueData = { ...req.body };

        // Eğer multer ile bir dosya yüklendiyse, dosya yolunu veriye ekliyoruz
        if (req.file) {
            issueData.imageUrl = `/uploads/${req.file.filename}`;
        }

        const newIssue = await issueService.createIssue(issueData);
        res.status(201).json({ mesaj: 'Arıza başarıyla oluşturuldu!', issue: newIssue });
    } catch (error) {
        next(error); // Global Error Handler'a yönlendiriyoruz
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
        
        const updatedIssue = await issueService.assignIssueToWorker(id, assignedWorkerId);
        
        res.status(200).json({ mesaj: 'Arıza başarıyla çalışana atandı.', issue: updatedIssue });
    } catch (error) {
        next(error);
    }
};

exports.getMyIssueStats = async (req, res, next) => {
    try {
        const stats = await issueService.getCitizenIssueStats(req.user.id);
        res.status(200).json(stats);
    } catch (error) {
        next(error);
    }
};