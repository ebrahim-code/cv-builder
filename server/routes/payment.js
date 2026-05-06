const express = require('express');
const { Package, Transaction } = require('../models');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get all available packages
router.get('/packages', async (req, res) => {
  try {
    const packages = await Package.findAll();
    res.json(packages);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit payment verification
router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { packageId, referralNumber, paymentMethod } = req.body;
    
    const transaction = await Transaction.create({
      userId: req.user.id,
      packageId,
      referralNumber,
      paymentMethod
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
