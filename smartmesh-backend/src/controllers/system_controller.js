const systemService = require('../services/system_service');
const systemSettingsService = require('../services/system_settings_service');
const systemOperationalSettingsService = require('../services/system_operational_settings_service');
const portalIdentityService = require('../services/portal_identity_service');
const { SystemLog } = require('../models');

exports.getSystemOverview = async (req, res) => {
    try {
        const overview = await systemService.getSystemOverview();
        res.status(200).json(overview);
    } catch (error) {
        console.error('Sistem özeti alınamadı:', error);
        res.status(500).json({ error: 'Sistem bilgileri yüklenirken bir hata oluştu.' });
    }
};

exports.getArchitectureSettings = async (req, res) => {
    try {
        const data = await systemSettingsService.getArchitectureSettings();
        res.status(200).json(data);
    } catch (error) {
        console.error('Mimari ayarlar alınamadı:', error);
        res.status(500).json({ error: 'Ayarlar yüklenirken bir hata oluştu.' });
    }
};

exports.updateArchitectureSettings = async (req, res) => {
    try {
        const data = await systemSettingsService.updateArchitectureSettings(
            req.body,
            req.user?.id
        );

        res.status(200).json({
            mesaj: 'Sistem mimarisi ayarları kaydedildi.',
            ...data,
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getPortalIdentity = async (req, res) => {
    try {
        const identity = await portalIdentityService.getPortalIdentity();
        res.status(200).json(identity);
    } catch (error) {
        console.error('Portal kimliği alınamadı:', error);
        res.status(500).json({ error: 'Portal kimliği yüklenirken bir hata oluştu.' });
    }
};

exports.updatePortalIdentity = async (req, res) => {
    try {
        const identity = await portalIdentityService.updatePortalIdentity(req.body, req.user?.id);

        res.status(200).json({
            mesaj: 'Portal kimliği ayarları kaydedildi.',
            ...identity,
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.uploadPortalLogo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Logo dosyası yüklenmedi.' });
        }

        const logoUrl = `/uploads/${req.file.filename}`;
        const identity = await portalIdentityService.updateLogo(logoUrl, req.user?.id);

        res.status(200).json({
            mesaj: 'Logo başarıyla güncellendi.',
            ...identity,
        });
    } catch (error) {
        res.status(400).json({ error: error.message || 'Logo yüklenirken bir hata oluştu.' });
    }
};

const mapNodeStatusForConsole = (status) => {
    if (status === 'ONLINE') return 'healthy';
    if (status === 'DEGRADED') return 'warning';
    return 'error';
};

exports.getOperationalSettings = async (req, res) => {
    try {
        const data = await systemOperationalSettingsService.getOperationalSettings();
        res.status(200).json(data);
    } catch (error) {
        console.error('Operasyonel ayarlar alınamadı:', error);
        res.status(500).json({ error: 'Operasyonel ayarlar yüklenirken bir hata oluştu.' });
    }
};

exports.updateOperationalSettings = async (req, res) => {
    try {
        const data = await systemOperationalSettingsService.updateOperationalSettings(
            req.body,
            req.user?.id
        );

        res.status(200).json({
            mesaj: 'Operasyonel ayarlar kaydedildi.',
            ...data,
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getConsoleSettings = async (req, res) => {
    try {
        const limit = Math.min(Number(req.query.logLimit) || 5, 20);
        const [overview, architecture, operational, recentLogs] = await Promise.all([
            systemService.getSystemOverview(),
            systemSettingsService.getArchitectureSettings(),
            systemOperationalSettingsService.getOperationalSettings(),
            SystemLog.findAll({
                order: [['createdAt', 'DESC']],
                limit,
            }),
        ]);

        const clusterNodes = (overview.nodes || []).slice(0, 3).map((node) => ({
            id: node.id,
            status: mapNodeStatusForConsole(node.status),
        }));

        res.status(200).json({
            overview: {
                stats: overview.stats,
                nodes: overview.nodes,
            },
            architecture: architecture.settings,
            clusterHealth: architecture.clusterHealth,
            clusterNodes,
            operational: operational.settings,
            compliance: operational.compliance,
            recentLogs,
        });
    } catch (error) {
        console.error('Konsol ayarları alınamadı:', error);
        res.status(500).json({ error: 'Sistem ayarları yüklenirken bir hata oluştu.' });
    }
};
