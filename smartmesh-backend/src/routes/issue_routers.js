const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issue_controller');
const upload = require('../middlewares/upload_middleware'); 
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware');

// Herkes arızaları listeleyebilir ve detay görebilir (Token istemiyoruz)
router.get('/', issueController.getAllIssues);
router.get('/my/stats', verifyToken, issueController.getMyIssueStats);
router.get('/:id', issueController.getIssueById);

// Yeni arıza oluşturmak için sisteme giriş yapmış olmak şart (verifyToken ve Multer eklendi)
router.post('/', verifyToken, upload.single('image'), issueController.createIssue);

// Arızayı çalışana atamak için sadece 'admin' veya 'worker' yetkisi gereksin
router.patch('/:id/assign', verifyToken, verifyRole('admin', 'worker'), issueController.assignIssueToWorker);

// Arıza güncelleme ve silme işlemleri için token ve yetki şartları
router.put('/:id', verifyToken, issueController.updateIssue);
router.delete('/:id', verifyToken, verifyRole('admin'), issueController.deleteIssue); // Sadece admin silebilir

module.exports = router;