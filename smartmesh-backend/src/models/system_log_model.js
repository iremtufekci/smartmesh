const {DataTypes} = require('sequelize');
const { sequelize } = require('../config/database');
const SystemLog = sequelize.define('SystemLog', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true    
},
    level: {
        type: DataTypes.ENUM('info', 'warning', 'error'),
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    ipAddress: {
        type: DataTypes.STRING,
        allowNull: true
    }
},{tableName: 'system_logs', timestamps: true});
module.exports = SystemLog;