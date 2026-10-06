const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SystemOperationalSettings = sequelize.define(
    'SystemOperationalSettings',
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        mfaRequired: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        sessionTimeoutMinutes: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 30,
        },
        aiThresholdPercent: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 85,
        },
        emergencyTriggers: {
            type: DataTypes.TEXT,
            allowNull: false,
            defaultValue: JSON.stringify(['Deprem', 'Sel', 'Yangın']),
        },
        logArchivePolicy: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'KVKK/GDPR',
        },
        sensitiveDataMasking: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        autoBackupTime: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: '04:00',
        },
        updatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    { tableName: 'system_operational_settings', timestamps: true }
);

module.exports = SystemOperationalSettings;
