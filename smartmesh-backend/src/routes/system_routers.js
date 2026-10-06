const express = require('express');
const router = express.Router();
const systemController = require('../controllers/system_controller');
const upload = require('../middlewares/upload_middleware');
const { verifyToken, verifyRole } = require('../middlewares/auth_middleware');

router.get('/overview', verifyToken, verifyRole('super_admin'), systemController.getSystemOverview);
router.get('/settings/console', verifyToken, verifyRole('super_admin'), systemController.getConsoleSettings);
router.get('/settings/architecture', verifyToken, verifyRole('super_admin'), systemController.getArchitectureSettings);
router.patch('/settings/architecture', verifyToken, verifyRole('super_admin'), systemController.updateArchitectureSettings);
router.get('/settings/operational', verifyToken, verifyRole('super_admin'), systemController.getOperationalSettings);
router.patch('/settings/operational', verifyToken, verifyRole('super_admin'), systemController.updateOperationalSettings);

router.get('/settings/portal', systemController.getPortalIdentity);
router.patch('/settings/portal', verifyToken, verifyRole('super_admin'), systemController.updatePortalIdentity);
router.post(
    '/settings/portal/logo',
    verifyToken,
    verifyRole('super_admin'),
    upload.single('logo'),
    systemController.uploadPortalLogo
);

module.exports = router;