const {DataTypes} = require('sequelize');
const { sequelize } = require('../config/database');
const User = sequelize.define('User', {
    id: { 
        type:DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
       
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    tcNo: {
        type: DataTypes.STRING(11),
        allowNull: true,
        unique: true,
    },
    notifyEmail: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    },
    notifySms: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    notifyPush: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    },
    password: {
            type: DataTypes.STRING,
            allowNull: false
    } ,       
    role: {
            type: DataTypes.ENUM('citizen', 'admin','super_admin','worker'),
            defaultValue: 'citizen',
            allowNull: false
    },
    workerStatus: {
        type: DataTypes.ENUM('available', 'busy', 'offline'),
        allowNull: true,
        defaultValue: 'available',
    },
    accountStatus: {
        type: DataTypes.ENUM('active', 'suspended'),
        allowNull: false,
        defaultValue: 'active',
    },
    lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    suspensionReason: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    currentLocation:{
        type: DataTypes.GEOMETRY('POINT', 4326),
        allowNull: true

    }
},{tableName: 'users', timestamps: true});
module.exports = User;