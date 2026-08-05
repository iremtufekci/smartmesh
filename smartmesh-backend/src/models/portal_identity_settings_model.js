const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PortalIdentitySettings = sequelize.define(
    'PortalIdentitySettings',
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        logoUrl: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        appTitle: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'SmartMesh Municipal Infrast',
        },
        themeColors: {
            type: DataTypes.TEXT,
            allowNull: false,
            defaultValue: JSON.stringify(['#1e3a8a', '#2563eb', '#0f172a']),
        },
        updatedBy: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    { tableName: 'portal_identity_settings', timestamps: true }
);

module.exports = PortalIdentitySettings;
