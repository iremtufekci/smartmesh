const {DataTypes} = require('sequelize');
const { sequelize } = require('../config/database');
const Issue = sequelize.define('Issue', {
    id: { 
        type:DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    photoUrl: {
        type: DataTypes.STRING,
        allowNull: true
    },
    resolutionPhotoUrl: {
        type: DataTypes.STRING,
        allowNull: true
    },
    resolutionNotes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    aiCategory: {
        type: DataTypes.STRING,
        allowNull: true
    },
    aiPriority: {
        type: DataTypes.ENUM('low', 'medium', 'high'),
        allowNull: false,
        defaultValue: 'medium'
    },
    status: {
        type: DataTypes.ENUM('pending', 'assigned', 'in_progress', 'resolved'),
        defaultValue: 'pending',
        allowNull: false
    },
    citizenId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    assignedWorkerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    assignedById: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    categoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    duplicateOfId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    supportCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    adressText: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    location: {
        type: DataTypes.GEOMETRY('POINT', 4326),
        allowNull: false
    }
},{tableName: 'issues', timestamps: true});
module.exports = Issue;