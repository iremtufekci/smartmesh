const {SystemLog} = require('../models');

//Sistem loglarını getiren fonksiyon
exports.getAllSystemLogs = async (req, res) => {
    try{
       const logs = await SystemLog.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Sistem logları getirilirken hata oluştu: ' + error.message });
    }
};
