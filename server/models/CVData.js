const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CVData = sequelize.define('CVData', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  templateId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  personalInfo: {
    type: DataTypes.JSON, // stores { fullName, email, phone, address, linkedin, photoUrl, aboutMe }
    allowNull: true
  },
  education: {
    type: DataTypes.JSON, // stores array of { degree, university, graduationYear, cgpa }
    allowNull: true
  },
  experience: {
    type: DataTypes.JSON, // stores array of { jobTitle, company, startDate, endDate, description }
    allowNull: true
  },
  skills: {
    type: DataTypes.JSON, // stores array of strings
    allowNull: true
  }
}, {
  timestamps: true
});

module.exports = CVData;
