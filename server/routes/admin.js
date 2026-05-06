const express = require('express');
const { Transaction, User, Package } = require('../models');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied: Admins only' });
  }
};

// Get all pending transactions
router.get('/transactions', authMiddleware, isAdmin, async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      include: [
        { model: User, attributes: ['name', 'email'] },
        { model: Package, attributes: ['name', 'price'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify or reject a transaction
router.patch('/transactions/:id/status', authMiddleware, isAdmin, async (req, res) => {
  try {
    const { status } = req.body; // 'verified' or 'rejected'
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const transaction = await Transaction.findByPk(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    transaction.status = status;
    await transaction.save();

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all templates (also used by users, so no isAdmin here, maybe separate route later, but for now we put it here and make it public or just for admin)
router.get('/templates', authMiddleware, async (req, res) => {
  try {
    const { Template } = require('../models');
    const templates = await Template.findAll();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new template
router.post('/templates', authMiddleware, isAdmin, async (req, res) => {
  try {
    const { Template } = require('../models');
    const { name, htmlContent, thumbnailUrl } = req.body;
    const template = await Template.create({ name, htmlContent, thumbnailUrl });
    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a template's thumbnail
router.patch('/templates/:id/thumbnail', authMiddleware, isAdmin, async (req, res) => {
  try {
    const { Template } = require('../models');
    const { thumbnailUrl } = req.body;
    await Template.update({ thumbnailUrl }, { where: { id: req.params.id } });
    res.json({ message: 'Thumbnail updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a template
router.delete('/templates/:id', authMiddleware, isAdmin, async (req, res) => {
  try {
    const { Template } = require('../models');
    await Template.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Template deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
