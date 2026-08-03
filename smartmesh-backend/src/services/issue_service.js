const { User, Issue, Category } = require('../models');
const { Op } = require('sequelize'); // Op operatörleri için gerekli

class IssueService {
    // Yeni arıza kaydı (imageUrl desteğiyle güncellendi)
    async createIssue(issueData) {
        const { title, description, categoryId, latitude, longitude, citizenId, adressText, imageUrl } = issueData;
        
        let pointLocation = null;
        if (latitude && longitude) {
            pointLocation = {
                type: 'Point',
                coordinates: [longitude, latitude] // Önce Boylam, sonra Enlem
            };
        }

        return await Issue.create({
            title, 
            description, 
            categoryId, 
            latitude, 
            longitude, 
            citizenId, 
            adressText, 
            imageUrl, // <-- Yüklenen resmin yolu veritabanına eklendi
            location: pointLocation
        });
    }

    // Tüm arıza kayıtlarını filtreleme desteği ile listeleyen fonksiyon
    async getAllIssues(queryParams = {}) {
        const { categoryId, status } = queryParams;
        let whereCondition = {};

        // Eğer filtrelerde categoryId gönderildiyse ekle
        if (categoryId) {
            whereCondition.categoryId = categoryId;
        }

        // Eğer filtrelerde status gönderildiyse ekle
        if (status) {
            whereCondition.status = status;
        }

        return await Issue.findAll({
            where: whereCondition, // Dinamik filtre koşulu
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email'] },
                { model: Category }
            ]
        });
    }

    // Id değerine göre tek arızanın detayını getiren
    async getIssueById(id) {
        const issue = await Issue.findByPk(id, {
            include: [
                { model: User, as: 'citizen', attributes: ['id', 'name', 'email'] },
                { model: User, as: 'assignedWorker', attributes: ['id', 'name', 'email'] },
                { model: Category }
            ]
        });
        
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }
        return issue;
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

        return await issue.update(updateData);
    }

    // Belirli bir ıdye sahip arıza kaydını silen
    async deleteIssue(id) {
        const issue = await Issue.findByPk(id);
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }
        await issue.destroy();
        return true;
    }

    // Bir arızayı saha çalışanına atayan
    async assignIssueToWorker(id, assignedWorkerId) {
        const issue = await Issue.findByPk(id);
        if (!issue) {
            throw new Error('Arıza bulunamadı.');
        }
        
        const worker = await User.findByPk(assignedWorkerId);
        if (!worker || worker.role !== 'worker') {
            throw new Error('Geçersiz çalışan ID.');
        }
        
        issue.assignedWorkerId = assignedWorkerId;
        await issue.save();
        
        return issue;
    }
    
}

module.exports = new IssueService();