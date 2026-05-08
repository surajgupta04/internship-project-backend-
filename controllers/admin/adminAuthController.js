const Admin = require('../../models/Admin.model');
const jwt = require('jsonwebtoken');

// 🔑 Generate JWT Token for Admin
const generateAdminToken = (adminId, type) => {
  return jwt.sign(
    { 
      adminId, 
      type,
      isAdmin: true 
    }, 
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

// 👑 Register Admin (Super Admin Only)
const registerAdmin = async (req, res) => {
  try {
    const { 
      username, 
      password, 
      type = 'admin', 
      appId, 
      permissions = [] 
    } = req.body;

    // Validation
    if (!username || !password || !appId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username, password and appId are required.' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 6 characters.' 
      });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ 
      username: username.toLowerCase().trim() 
    });
    
    if (existingAdmin) {
      return res.status(409).json({ 
        success: false, 
        message: 'Admin username already exists.' 
      });
    }

    // Check if appId already exists
    const existingAppId = await Admin.findOne({ appId });
    if (existingAppId) {
      return res.status(409).json({ 
        success: false, 
        message: 'App ID already exists.' 
      });
    }

    // Create new admin
    const newAdmin = new Admin({
      username: username.toLowerCase().trim(),
      password,
      type: type === 'super-admin' ? 'super-admin' : 'admin',
      appId: appId.trim(),
      permissions: Array.isArray(permissions) ? permissions : [],
      lastLoginIP: req.ip,
      isActive: true
    });

    await newAdmin.save();

    // Generate token
    const token = generateAdminToken(newAdmin._id, newAdmin.type);

    res.status(201).json({
      success: true,
      message: 'Admin registered successfully',
      token,
      admin: newAdmin
    });

  } catch (error) {
    console.error('Admin registration error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        message: `${field} already exists.`
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Server error during admin registration.' 
    });
  }
};

// 🔐 Login Admin
const loginAdmin = async (req, res) => {
  try {
    const { username, password, appId } = req.body;

    // Validation
    if (!username || !password || !appId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username, password and appId are required.' 
      });
    }

    // Find admin with password
    const admin = await Admin.findOne({ 
      username: username.toLowerCase().trim(),
      appId: appId.trim()
    }).select('+password');

    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username, password or appId.' 
      });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(403).json({ 
        success: false, 
        message: 'Admin account is deactivated. Please contact super admin.' 
      });
    }

    // Verify password
    const isPasswordMatch = await admin.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username, password or appId.' 
      });
    }

    // Update login info
    admin.lastLoginAt = new Date();
    admin.lastLoginIP = req.ip;
    await admin.save();

    // Generate token
    const token = generateAdminToken(admin._id, admin.type);

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      token,
      admin: {
        _id: admin._id,
        username: admin.username,
        type: admin.type,
        permissions: admin.permissions,
        lastLoginAt: admin.lastLoginAt,
        isActive: admin.isActive
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during admin login.' 
    });
  }
};

// 🚪 Logout Admin
const logoutAdmin = async (req, res) => {
  try {
    // Since JWT is stateless, we handle logout on client side
    // But we can track logout activity if needed
    
    res.status(200).json({
      success: true,
      message: 'Admin logout successful. Please clear token on client side.'
    });

  } catch (error) {
    console.error('Admin logout error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during admin logout.' 
    });
  }
};

// 👤 Get Admin Profile
const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.adminId);
    
    if (!admin) {
      return res.status(404).json({ 
        success: false, 
        message: 'Admin not found.' 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Admin profile fetched successfully',
      admin
    });

  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching admin profile.' 
    });
  }
};

// ✏️ Update Admin Profile
const updateAdminProfile = async (req, res) => {
  try {
    const { username, permissions, isActive } = req.body;
    const adminId = req.admin.adminId;

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    // Update fields
    if (username && username !== admin.username) {
      // Check if username is already taken
      const existingAdmin = await Admin.findOne({ 
        username: username.toLowerCase().trim(),
        _id: { $ne: adminId }
      });
      
      if (existingAdmin) {
        return res.status(409).json({
          success: false,
          message: "Username already exists"
        });
      }
      admin.username = username.toLowerCase().trim();
    }

    if (Array.isArray(permissions)) {
      admin.permissions = permissions;
    }

    if (typeof isActive === 'boolean') {
      // Prevent self-deactivation
      if (adminId === req.admin.adminId && !isActive) {
        return res.status(400).json({
          success: false,
          message: "You cannot deactivate your own account"
        });
      }
      admin.isActive = isActive;
    }

    await admin.save();

    res.status(200).json({
      success: true,
      message: "Admin profile updated successfully",
      admin
    });

  } catch (error) {
    console.error("Update admin profile error:", error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while updating admin profile"
    });
  }
};

// 🔍 Check if Admin Exists
const checkAdminExists = async (req, res) => {
  try {
    const { username, appId } = req.query;

    if (!username && !appId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username or appId required.' 
      });
    }

    const query = {};
    if (username) query.username = username.toLowerCase();
    if (appId) query.appId = appId;

    const existingAdmin = await Admin.findOne(query);
    res.status(200).json({ 
      success: true, 
      exists: !!existingAdmin 
    });

  } catch (error) {
    console.error('Check admin error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error.' 
    });
  }
};

module.exports = {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  getAdminProfile,
  updateAdminProfile,
  checkAdminExists
};