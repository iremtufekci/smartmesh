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
    password: {
            type: DataTypes.STRING,
            allowNull: false
    } ,       
    role: {
            type: DataTypes.ENUM('citizen', 'admin','super_admin','worker'),
            defaultValue: 'citizen',
            allowNull: false
    },
    currentLocation:{
        type: DataTypes.GEOMETRY('POINT', 4326),
        allowNull: true

    }
},{tableName: 'users', timestamps: true});
module.exports = User;