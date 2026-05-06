const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('cv_builder_db', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,
});

module.exports = sequelize;
