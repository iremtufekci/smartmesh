const {sequelize} = require('../config/database');

const SystemLog = require('./system_log_model');
const ApiRequestLog = require('./api_request_log_model');
const Category = require('./category_model');   
const User = require('./user_model');
const Issue = require('./issue_model');
const SystemArchitectureSettings = require('./system_architecture_settings_model');
const SystemOperationalSettings = require('./system_operational_settings_model');
const PortalIdentitySettings = require('./portal_identity_settings_model');
const Notification = require('./notification_model');

User.hasMany(Issue, { foreignKey: 'citizenId', as: 'citizenIssues' });
Issue.belongsTo(User, { foreignKey: 'citizenId', as: 'citizen' });

User.hasMany(Issue, { foreignKey: 'assignedWorkerId', as: 'workerIssues' });
Issue.belongsTo(User, { foreignKey: 'assignedWorkerId', as: 'assignedWorker' });

User.hasMany(Issue, { foreignKey: 'assignedById', as: 'assignedIssues' });
Issue.belongsTo(User, { foreignKey: 'assignedById', as: 'assignedBy' });

Category.hasMany(Issue, { foreignKey: 'categoryId' });
Issue.belongsTo(Category, { foreignKey: 'categoryId' });

User.hasMany(SystemLog, { foreignKey: 'userId' });
SystemLog.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(ApiRequestLog, { foreignKey: 'userId', allowNull: true });
ApiRequestLog.belongsTo(User, { foreignKey: 'userId', allowNull: true });

User.hasMany(SystemArchitectureSettings, { foreignKey: 'updatedBy', as: 'architectureSettingUpdates' });
SystemArchitectureSettings.belongsTo(User, { foreignKey: 'updatedBy', as: 'updatedByUser' });

User.hasMany(PortalIdentitySettings, { foreignKey: 'updatedBy', as: 'portalIdentityUpdates' });
PortalIdentitySettings.belongsTo(User, { foreignKey: 'updatedBy', as: 'updatedByUser' });

User.hasMany(SystemOperationalSettings, { foreignKey: 'updatedBy', as: 'operationalSettingUpdates' });
SystemOperationalSettings.belongsTo(User, { foreignKey: 'updatedBy', as: 'updatedByUser' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Issue.hasMany(Notification, { foreignKey: 'issueId', as: 'notifications' });
Notification.belongsTo(Issue, { foreignKey: 'issueId', as: 'issue' });

module.exports = {
    sequelize,
    SystemLog,
    ApiRequestLog,  
    Category,
    User,
    Issue,
    SystemArchitectureSettings,
    SystemOperationalSettings,
    PortalIdentitySettings,
    Notification,
};