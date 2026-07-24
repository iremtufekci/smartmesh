const { User, Issue, Category } = require('../models');

// Yeni arıza kaydı oluşturan fonksiyon
exports.createIssue = async (req, res) => {
    try {
        const { title, description, categoryId, latitude, longitude, citizenId, adressText } = req.body;
        
        // PostGIS için GeoJSON Point formatı oluşturuyoruz
        const pointLocation = {
            type: 'Point',
            coordinates: [longitude, latitude] // Önce Boylam (longitude), sonra Enlem (latitude) yazılır!
        };

        const newIssue = await Issue.create({
            title, 
            description, 
            categoryId, 
            latitude, 
            longitude, 
            citizenId, 
            adressText, 
            location: pointLocation // PostGIS formatına uygun veri
        });
        
        res.status(201).json({ mesaj: 'Arıza başarıyla oluşturuldu!', issue: newIssue });
    } catch (error) {
        res.status(400).json({ error: 'Arıza oluşturulurken hata oluştu: ' + error.message });
    }
};

// Tüm arıza kayıtlarını ilişkili verilerle birlikte listeleyen fonksiyon
exports.getAllIssues = async (req, res) => {
    try {
        const issues = await Issue.findAll({
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email'] },
                { model: Category }
            ]
        });
        res.status(200).json(issues);
    } catch (error) {
        res.status(500).json({ error: 'Arızalar getirilirken hata oluştu: ' + error.message });
    }
};

// ID değerine göre tek bir arızanın detayını getiren fonksiyon
exports.getIssueById = async (req, res) => {
    try {
        const issue = await Issue.findByPk(req.params.id, {
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email'] },
                { model: Category }
            ]
        });
        
        // Düzeltme: Arıza bulunamadıysa 404 dönmeli
        if (!issue) {
            return res.status(404).json({ hata: 'Arıza bulunamadı.' });
        }  
        
        res.status(200).json(issue);
    } catch (error) {
        res.status(500).json({ hata: 'Arıza getirilirken hata oluştu: ' + error.message });
    }
};

// Mevcut bir arıza kaydını güncelleyen fonksiyon
exports.updateIssue = async (req, res) => {
    try {
        const issue = await Issue.findByPk(req.params.id);
        if (!issue) {
            return res.status(404).json({ hata: 'Arıza bulunamadı.' });
        }

        // Eğer istek içinde enlem ve boylam güncelleniyorsa location'ı da yeniden hesapla
        let updateData = { ...req.body };
        if (req.body.latitude && req.body.longitude) {
            updateData.location = {
                type: 'Point',
                coordinates: [req.body.longitude, req.body.latitude]
            };
        }

        await issue.update(updateData);
        res.status(200).json({ mesaj: 'Arıza başarıyla güncellendi!', issue });
    } catch (error) {
        res.status(500).json({ hata: 'Arıza güncellenirken hata oluştu: ' + error.message });
    }
};

// Belirli bir ID'ye sahip arıza kaydını silen fonksiyon
exports.deleteIssue = async (req, res) => {
    try {
        const issue = await Issue.findByPk(req.params.id);
        if (!issue) {
            return res.status(404).json({ hata: 'Arıza bulunamadı.' });
        }
        await issue.destroy();
        res.status(200).json({ mesaj: 'Arıza başarıyla silindi.' });
    } catch (error) {
        res.status(500).json({ hata: 'Arıza silinirken hata oluştu: ' + error.message });
    }
};

// Bir arızayı saha çalışanına (worker) atayan fonksiyon
exports.assignIssueToWorker = async (req, res) => {
    try {
        const { id } = req.params;
        const { assignedWorkerId } = req.body;
        
        const issue = await Issue.findByPk(id);
        if (!issue) {
            return res.status(404).json({ hata: 'Arıza bulunamadı.' });
        }
        
        const worker = await User.findByPk(assignedWorkerId);
        if (!worker || worker.role !== 'worker') {
            return res.status(400).json({ hata: 'Geçersiz çalışan ID.' });
        }
        
        issue.assignedWorkerId = assignedWorkerId;
        await issue.save();
        
        res.status(200).json({ mesaj: 'Arıza başarıyla çalışana atandı.', issue });
    } catch (error) {
        res.status(500).json({ hata: 'Arıza çalışana atanırken hata oluştu: ' + error.message });
    }
};