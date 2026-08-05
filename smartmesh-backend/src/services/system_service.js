const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const { sequelize, ApiRequestLog, SystemLog } = require('../models');
const issueService = require('./issue_service');

const INFRA_NODES = [
    {
        key: 'database',
        id: 'NODE_DB1',
        name: 'PostgreSQL Veritabanı',
        region: 'Birincil DC',
        endpointPattern: null,
    },
    {
        key: 'auth',
        id: 'NODE_AU1',
        name: 'Kimlik Doğrulama Servisi',
        region: 'Birincil DC',
        endpointPattern: '/api/auth',
    },
    {
        key: 'users',
        id: 'NODE_US1',
        name: 'Kullanıcı Yönetimi',
        region: 'Birincil DC',
        endpointPattern: '/api/users',
    },
    {
        key: 'issues',
        id: 'NODE_IS1',
        name: 'Bildirim İşlem Hattı',
        region: 'Birincil DC',
        endpointPattern: '/api/issues',
    },
    {
        key: 'categories',
        id: 'NODE_CT1',
        name: 'Kategori Servisi',
        region: 'Birincil DC',
        endpointPattern: '/api/categories',
    },
    {
        key: 'system_logs',
        id: 'NODE_LG1',
        name: 'Sistem Log Servisi',
        region: 'Birincil DC',
        endpointPattern: '/api/system-logs',
    },
    {
        key: 'storage',
        id: 'NODE_ST1',
        name: 'Dosya Depolama',
        region: 'Kenar Bölge',
        endpointPattern: '/uploads',
    },
];

const roundPercent = (value) => Math.round(value * 100) / 100;

const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}g ${hours}s`;
    if (hours > 0) return `${hours}s ${minutes}dk`;
    return `${minutes}dk`;
};

const resolveNodeStatus = (totalRequests, failedRequests) => {
    if (totalRequests === 0) {
        return 'ONLINE';
    }

    const errorRate = failedRequests / totalRequests;

    if (errorRate >= 0.4) return 'OFFLINE';
    if (errorRate >= 0.08) return 'DEGRADED';
    return 'ONLINE';
};

const resolveLoad = (avgResponseTime, requestCount, maxRequestCount) => {
    const latencyLoad = Math.min(100, Math.round((avgResponseTime || 0) / 8));
    const volumeLoad =
        maxRequestCount > 0 ? Math.min(100, Math.round((requestCount / maxRequestCount) * 100)) : 0;

    return Math.min(100, Math.max(5, Math.round(latencyLoad * 0.65 + volumeLoad * 0.35)));
};

class SystemService {
    async getApiMetricsSince(sinceDate) {
        const logs = await ApiRequestLog.findAll({
            where: {
                createdAt: { [Op.gte]: sinceDate },
            },
            attributes: ['endpoint', 'statusCode', 'responseTime'],
        });

        const totalRequests = logs.length;
        const failedRequests = logs.filter((log) => log.statusCode >= 500).length;
        const availability =
            totalRequests > 0
                ? roundPercent(((totalRequests - failedRequests) / totalRequests) * 100)
                : 100;

        return {
            logs,
            totalRequests,
            failedRequests,
            availability,
        };
    }

    async getNodeMetrics(endpointPattern, logs) {
        const nodeLogs = logs.filter((log) => log.endpoint.startsWith(endpointPattern));

        const totalRequests = nodeLogs.length;
        const failedRequests = nodeLogs.filter((log) => log.statusCode >= 500).length;
        const avgResponseTime =
            totalRequests > 0
                ? nodeLogs.reduce((sum, log) => sum + log.responseTime, 0) / totalRequests
                : 0;

        return {
            totalRequests,
            failedRequests,
            avgResponseTime,
            status: resolveNodeStatus(totalRequests, failedRequests),
        };
    }

    async checkDatabaseNode() {
        try {
            await sequelize.authenticate();
            return { status: 'ONLINE', load: 18 };
        } catch {
            return { status: 'OFFLINE', load: 100 };
        }
    }

    async checkStorageNode() {
        const uploadsDir = path.join(__dirname, '../uploads');

        try {
            await fs.promises.access(uploadsDir, fs.constants.R_OK | fs.constants.W_OK);
            const files = await fs.promises.readdir(uploadsDir);
            const load = Math.min(100, Math.max(8, files.length * 3));
            return { status: 'ONLINE', load };
        } catch {
            return { status: 'DEGRADED', load: 72 };
        }
    }

    async getInfrastructureNodes(recentLogs) {
        const requestCounts = INFRA_NODES.filter((node) => node.endpointPattern).map((node) =>
            recentLogs.filter((log) => log.endpoint.startsWith(node.endpointPattern)).length
        );
        const maxRequestCount = Math.max(...requestCounts, 1);

        const nodes = await Promise.all(
            INFRA_NODES.map(async (node) => {
                if (node.key === 'database') {
                    const dbState = await this.checkDatabaseNode();
                    return {
                        id: node.id,
                        name: node.name,
                        region: node.region,
                        status: dbState.status,
                        load: dbState.load,
                    };
                }

                if (node.key === 'storage') {
                    const storageState = await this.checkStorageNode();
                    return {
                        id: node.id,
                        name: node.name,
                        region: node.region,
                        status: storageState.status,
                        load: storageState.load,
                    };
                }

                const metrics = await this.getNodeMetrics(node.endpointPattern, recentLogs);

                return {
                    id: node.id,
                    name: node.name,
                    region: node.region,
                    status: metrics.status,
                    load: resolveLoad(metrics.avgResponseTime, metrics.totalRequests, maxRequestCount),
                };
            })
        );

        return nodes;
    }

    async getSystemOverview() {
        const now = Date.now();
        const last24Hours = new Date(now - 24 * 60 * 60 * 1000);
        const last30Days = new Date(now - 30 * 24 * 60 * 60 * 1000);

        const [issueStats, apiMetrics24h, apiMetrics30d, recentErrorLogs] = await Promise.all([
            issueService.getAdminIssueStats(),
            this.getApiMetricsSince(last24Hours),
            this.getApiMetricsSince(last30Days),
            SystemLog.count({
                where: {
                    level: 'error',
                    createdAt: { [Op.gte]: last24Hours },
                },
            }),
        ]);

        const nodes = await this.getInfrastructureNodes(apiMetrics24h.logs);

        const activeNodes = nodes.filter((node) => node.status === 'ONLINE').length;
        const degradedNodes = nodes.filter((node) => node.status === 'DEGRADED').length;
        const totalNodes = nodes.length;

        const errorPenalty = Math.min(15, recentErrorLogs * 2);
        const degradedPenalty = degradedNodes * 4;
        const systemHealth = Math.max(
            0,
            Math.min(
                100,
                Math.round(
                    issueStats.successRate * 0.55 +
                        apiMetrics24h.availability * 0.35 +
                        (100 - errorPenalty - degradedPenalty) * 0.1
                )
            )
        );

        const uptimeSeconds = process.uptime();

        return {
            stats: {
                systemHealth,
                systemHealthLabel: systemHealth >= 90 ? 'Operasyonel' : systemHealth >= 70 ? 'Kısmi Sorun' : 'Kritik',
                activeNodes,
                totalNodes,
                uptimePercent: apiMetrics30d.availability,
                uptimeLabel: 'Son 30 gün ort.',
                serverUptime: formatUptime(uptimeSeconds),
                tlsVersion: process.env.TLS_VERSION || '1.3',
                tlsLabel: 'Zorunlu',
            },
            nodes,
        };
    }
}

module.exports = new SystemService();
