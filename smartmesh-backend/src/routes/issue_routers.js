const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issue_controller');
const upload = require('../middlewares/upload_middleware'); 
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware');

// Herkes arızaları listeleyebilir ve detay görebilir (Token istemiyoruz)
router.get('/', issueController.getAllIssues);
router.get('/my/stats', verifyToken, issueController.getMyIssueStats);
router.get('/my', verifyToken, issueController.getMyIssues);
router.get('/admin/stats', verifyToken, verifyRole('admin', 'super_admin'), issueController.getAdminIssueStats);
router.get('/super-admin/stats', verifyToken, verifyRole('super_admin'), issueController.getSuperAdminStats);
router.get('/super-admin/recent-issues', verifyToken, verifyRole('super_admin'), issueController.getSuperAdminRecentIssues);
router.get('/:id/navigation', verifyToken, verifyRole('worker', 'admin', 'super_admin'), issueController.getIssueNavigation);
router.get('/:id', issueController.getIssueById);

// Yeni arıza oluşturmak için sisteme giriş yapmış olmak şart (verifyToken ve Multer eklendi)
router.post('/', verifyToken, upload.single('image'), issueController.createIssue);

// Arızayı çalışana atamak için sadece 'admin' veya 'worker' yetkisi gereksin
router.patch('/:id/assign', verifyToken, verifyRole('admin', 'super_admin', 'worker'), issueController.assignIssueToWorker);
router.patch('/:id/start', verifyToken, verifyRole('worker'), issueController.startIssueProgress);
router.patch('/:id/complete', verifyToken, verifyRole('worker'), upload.single('image'), issueController.completeIssue);

// Arıza güncelleme ve silme işlemleri için token ve yetki şartları
router.put('/:id', verifyToken, issueController.updateIssue);
router.delete('/:id', verifyToken, verifyRole('admin'), issueController.deleteIssue); // Sadece admin silebilir

module.exports = router;