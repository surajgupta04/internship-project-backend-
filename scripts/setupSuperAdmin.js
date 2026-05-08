const mongoose = require('mongoose');
const Admin = require('../models/Admin.model');
const bcrypt = require('bcryptjs');

const setupSuperAdmin = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.DEFAULT_DB_URI || 'mongodb://localhost:27017/your-db');
    
    console.log('🔍 Checking for existing super admin...');
    
    // Check if super admin already exists
    const existingSuperAdmin = await Admin.findOne({ type: 'super-admin' });
    
    if (existingSuperAdmin) {
      console.log('✅ Super admin already exists:', existingSuperAdmin.username);
      process.exit(0);
    }
    
    // Create first super admin
    const superAdmin = new Admin({
      username: 'superadmin',
      password: 'superadmin123', // Will be hashed by pre-save middleware
      type: 'super-admin',
      appId: 'superapp001',
      permissions: ['*'],
      isActive: true
    });
    
    await superAdmin.save();
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
};

// Run setup if called directly
if (require.main === module) {
  setupSuperAdmin();
}

module.exports = setupSuperAdmin;