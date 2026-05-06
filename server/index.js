const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const { sequelize, User, Package, Transaction, CVData } = require('./models');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
const authRoutes = require('./routes/auth');
const cvRoutes = require('./routes/cv');
const paymentRoutes = require('./routes/payment');
const adminRoutes = require('./routes/admin');
const generateRoutes = require('./routes/generate');
const uploadRoutes = require('./routes/upload');
const aiRoutes = require('./routes/ai');
const bcrypt = require('bcryptjs');
const path = require('path');

app.use('/api/auth', authRoutes);
app.use('/api/cv', cvRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/generate', generateRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai', aiRoutes);

// Serve static files from the uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.send('CV Builder API is running');
});

const PORT = process.env.PORT || 5000;

// Initialize Database and Server
async function initialize() {
  try {
    // 1. Create database if it doesn't exist
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
    });
    await connection.query('CREATE DATABASE IF NOT EXISTS `cv_builder_db`;');
    await connection.end();
    console.log('Database cv_builder_db verified/created.');

    // 2. Sync Sequelize Models
    await sequelize.sync({ alter: true });
    console.log('Sequelize Models synchronized.');

    // 3. Seed initial packages if none exist
    const packageCount = await Package.count();
    if (packageCount === 0) {
      await Package.bulkCreate([
        { name: 'Basic', price: 150.00, template_limit: 1, letter_limit: 1 },
        { name: 'Pro', price: 300.00, template_limit: 3, letter_limit: 3 },
        { name: 'Premium', price: 500.00, template_limit: 10, letter_limit: 10 }
      ]);
      console.log('Default packages seeded.');
    }

    // 4. Seed Admin User
    const adminEmail = 'ebrollic@gmail.com';
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('456789', 10);
      await User.create({
        name: 'ebrahim worke',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin'
      });
      console.log('Admin user ebrollic@gmail.com created successfully.');
    }

    // 5. Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to initialize application:', error);
    process.exit(1);
  }
}

initialize();
