const { SystemArchitectureSettings, SystemLog } = require('../models');
const systemService = require('./system_service');

const DEFAULTS = {
    syncIntervalSeconds: 5,
    latencyThresholdMs: 150,
    loadBalancingStrategy: 'round-robin',
    dbOptimizationMode: 'automatic',
};

const LOAD_BALANCING_OPTIONS = ['round-robin', 'least-connections', 'ip-hash'];
const DB_OPTIMIZATION_OPTIONS = ['automatic', 'manual'];

const LOAD_BALANCING_LABELS = {
    'round-robin': 'Round Robin',
    'least-connections': 'Least Connections',
    'ip-hash': 'IP Hash',
};

const DB_OPTIMIZATION_LABELS = {
    automatic: 'OTOMATİK',
    manual: 'MANUEL',
};

const resolveMainHubStatus = (overview) => {
    const { stats, nodes } = overview;
    const databaseNode = nodes.find((node) => node.id === 'NODE_DB1');

    if (databaseNode?.status === 'OFFLINE' || stats.systemHealth < 50) {
        return { status: 'offline', label: 'PASİF' };
    }

    if (
        databaseNode?.status === 'DEGRADED' ||
        stats.activeNodes < stats.totalNodes ||
        stats.systemHealth < 85
    ) {
        return { status: 'degraded', label: 'KISITLI' };
    }

    return { status: 'active', label: 'AKTİF' };
};

class SystemSettingsService {
    async ensureDefaults() {
        const count = await SystemArchitectureSettings.count();
        if (count === 0) {
            await SystemArchitectureSettings.create(DEFAULTS);
        }
    }

    async getArchitectureSettings() {
        await this.ensureDefaults();

        const settings = await SystemArchitectureSettings.findOne({
            order: [['id', 'ASC']],
        });

        const overview = await systemService.getSystemOverview();
        const mainHub = resolveMainHubStatus(overview);

        return {
            settings: {
                syncIntervalSeconds: settings.syncIntervalSeconds,
                latencyThresholdMs: settings.latencyThresholdMs,
                loadBalancingStrategy: settings.loadBalancingStrategy,
                dbOptimizationMode: settings.dbOptimizationMode,
                updatedAt: settings.updatedAt,
            },
            clusterHealth: {
                mainHubStatus: mainHub.status,
                mainHubLabel: mainHub.label,
                dbOptimizationLabel:
                    DB_OPTIMIZATION_LABELS[settings.dbOptimizationMode] || 'OTOMATİK',
                loadBalancingLabel:
                    LOAD_BALANCING_LABELS[settings.loadBalancingStrategy] || settings.loadBalancingStrategy,
            },
            options: {
                loadBalancingStrategies: LOAD_BALANCING_OPTIONS,
                dbOptimizationModes: DB_OPTIMIZATION_OPTIONS,
            },
        };
    }

    async updateArchitectureSettings(payload, userId) {
        await this.ensureDefaults();

        const settings = await SystemArchitectureSettings.findOne({
            order: [['id', 'ASC']],
        });

        const syncIntervalSeconds = Number(payload.syncIntervalSeconds);
        const latencyThresholdMs = Number(payload.latencyThresholdMs);
        const { loadBalancingStrategy, dbOptimizationMode } = payload;

        if (!Number.isInteger(syncIntervalSeconds) || syncIntervalSeconds < 1 || syncIntervalSeconds > 30) {
            throw new Error('Senkronizasyon aralığı 1-30 saniye arasında olmalıdır.');
        }

        if (!Number.isInteger(latencyThresholdMs) || latencyThresholdMs < 50 || latencyThresholdMs > 5000) {
            throw new Error('Gecikme eşiği 50-5000 ms arasında olmalıdır.');
        }

        if (!LOAD_BALANCING_OPTIONS.includes(loadBalancingStrategy)) {
            throw new Error('Geçersiz yük dengeleme stratejisi.');
        }

        if (!DB_OPTIMIZATION_OPTIONS.includes(dbOptimizationMode)) {
            throw new Error('Geçersiz veritabanı optimizasyon modu.');
        }

        await settings.update({
            syncIntervalSeconds,
            latencyThresholdMs,
            loadBalancingStrategy,
            dbOptimizationMode,
            updatedBy: userId || null,
        });

        await SystemLog.create({
            level: 'info',
            message: `Sistem mimarisi ayarları güncellendi: senkron ${syncIntervalSeconds}sn, gecikme ${latencyThresholdMs}ms, yük dengeleme ${loadBalancingStrategy}.`,
            ipAddress: '127.0.0.1',
        });

        return this.getArchitectureSettings();
    }
}

module.exports = new SystemSettingsService();
