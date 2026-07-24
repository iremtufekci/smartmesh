const {DataTypes} = require('sequelize');
const { sequelize } = require('../config/database');
const ApiRequestLog = sequelize.define('ApiRequestLog', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    endpoint: {
        type: DataTypes.STRING,
        allowNull: false
    },
    method: {
        type: DataTypes.STRING,
        allowNull: false
    },
    statusCode: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    responseTime: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
},{tableName: 'api_request_logs', timestamps: true});
module.exports = ApiRequestLog;