const sequelize = require('../config/database');
const User = require('./User');
const Package = require('./Package');
const Transaction = require('./Transaction');
const CVData = require('./CVData');
const Template = require('./Template');

// Define Associations
User.hasMany(Transaction, { foreignKey: 'userId' });
Transaction.belongsTo(User, { foreignKey: 'userId' });

Package.hasMany(Transaction, { foreignKey: 'packageId' });
Transaction.belongsTo(Package, { foreignKey: 'packageId' });

User.hasOne(CVData, { foreignKey: 'userId' });
CVData.belongsTo(User, { foreignKey: 'userId' });

Template.hasMany(CVData, { foreignKey: 'templateId' });
CVData.belongsTo(Template, { foreignKey: 'templateId' });

module.exports = {
  sequelize,
  User,
  Package,
  Transaction,
  CVData,
  Template
};
