const express = require('express');
const { CVData } = require('../models');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get user's CV Data
router.get('/', authMiddleware, async (req, res) => {
  try {
    const cvData = await CVData.findOne({ where: { userId: req.user.id } });
    res.json(cvData || {});
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create or update CV Data
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { personalInfo, education, experience, skills } = req.body;
    let cvData = await CVData.findOne({ where: { userId: req.user.id } });

    if (cvData) {
      cvData = await cvData.update({ personalInfo, education, experience, skills });
    } else {
      cvData = await CVData.create({
        userId: req.user.id,
        personalInfo,
        education,
        experience,
        skills
      });
    }
    res.json(cvData);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all templates for public viewing (Homepage/Checkout)
router.get('/templates', async (req, res) => {
  try {
    const { Template } = require('../models');
    const templates = await Template.findAll();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
