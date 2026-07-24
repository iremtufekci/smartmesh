const {sequelize} = require('../config/database');

const SystemLog = require('./system_log_model');
const ApiRequestLog = require('./api_request_log_model');
const Category = require('./category_model');   
const User = require('./user_model');
const Issue = require('./issue_model');

User.hasMany(Issue, { foreignKey: 'citizenId', as: 'citizenIssues' });
Issue.belongsTo(User, { foreignKey: 'citizenId', as: 'citizen' });

User.hasMany(Issue, { foreignKey: 'assignedWorkerId', as: 'workerIssues' });
Issue.belongsTo(User, { foreignKey: 'assignedWorkerId', as: 'assignedWorker' });

Category.hasMany(Issue, { foreignKey: 'categoryId' });
Issue.belongsTo(Category, { foreignKey: 'categoryId' });

User.hasMany(SystemLog, { foreignKey: 'userId' });
SystemLog.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(ApiRequestLog, { foreignKey: 'userId', allowNull: true });
ApiRequestLog.belongsTo(User, { foreignKey: 'userId', allowNull: true });

module.exports = {
    sequelize,
    SystemLog,
    ApiRequestLog,  
    Category,
    User,
    Issue
};