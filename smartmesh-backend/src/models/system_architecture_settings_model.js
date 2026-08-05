const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SystemArchitectureSettings = sequelize.define(
    'SystemArchitectureSettings',
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        syncIntervalSeconds: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 5,
        },
        latencyThresholdMs: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 150,
        },
        loadBalancingStrategy: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'round-robin',
        },
        dbOptimizationMode: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'automatic',
        },
        updatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    { tableName: 'system_architecture_settings', timestamps: true }
);

module.exports = SystemArchitectureSettings;
