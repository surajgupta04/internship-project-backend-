const Admin = require('../../models/Admin.model');
const jwt = require('jsonwebtoken');

// 🔑 Generate JWT Token for Super Admin
const generateSuperAdminToken = (adminId) => {
  return jwt.sign(
    { 
      adminId, 
      type: 'super-admin',
      isAdmin: true 
    }, 
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

// 👑 Create First Super Admin (Initial Setup)
const createFirstSuperAdmin = async (req, res) => {
  try {
    // Check if any super admin already exists
    const existingSuperAdmin = await Admin.findOne({ type: 'super-admin' });
    
    if (existingSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Super admin already exists. Use regular admin registration instead.'
      });
    }

    const { 
      username = 'superadmin', 
      password = 'superadmin123', 
      appId = 'superapp001'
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

    // Create first super admin
    const superAdmin = new Admin({
      username: username.toLowerCase().trim(),
      password,
      type: 'super-admin',
      appId: appId.trim(),
      permissions: ['*'], // All permissions
      isActive: true,
      lastLoginIP: req.ip
    });

    await superAdmin.save();

    // Generate token
    const token = generateSuperAdminToken(superAdmin._id);

    res.status(201).json({
      success: true,
      message: 'First super admin created successfully! Please change the default credentials.',
      token,
      admin: {
        _id: superAdmin._id,
        username: superAdmin.username,
        type: superAdmin.type,
        permissions: superAdmin.permissions,
        appId: superAdmin.appId,
        registeredAt: superAdmin.registeredAt
      },
      warning: 'Please change the default username and password immediately for security.'
    });

  } catch (error) {
    console.error('Super admin creation error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        message: `${field} already exists.`
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Server error during super admin creation.' 
    });
  }
};

// 🔧 Setup Check - Check if super admin exists
const checkSuperAdminSetup = async (req, res) => {
  try {
    const superAdminExists = await Admin.findOne({ type: 'super-admin' });
    
    res.status(200).json({
      success: true,
      isSetup: !!superAdminExists,
      message: superAdminExists ? 
        'Super admin already exists. System is setup.' : 
        'No super admin found. Please run initial setup.'
    });

  } catch (error) {
    console.error('Setup check error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during setup check.' 
    });
  }
};

// 👥 Create Additional Super Admin (Existing Super Admin Only)
const createSuperAdmin = async (req, res) => {
  try {
    const { 
      username, 
      password, 
      appId 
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

    // Create new super admin
    const newSuperAdmin = new Admin({
      username: username.toLowerCase().trim(),
      password,
      type: 'super-admin',
      appId: appId.trim(),
      permissions: ['*'], // All permissions for super admin
      isActive: true,
      lastLoginIP: req.ip
    });

    await newSuperAdmin.save();

    res.status(201).json({
      success: true,
      message: 'Super admin created successfully',
      admin: {
        _id: newSuperAdmin._id,
        username: newSuperAdmin.username,
        type: newSuperAdmin.type,
        appId: newSuperAdmin.appId,
        registeredAt: newSuperAdmin.registeredAt
      }
    });

  } catch (error) {
    console.error('Super admin creation error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        message: `${field} already exists.`
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Server error during super admin creation.' 
    });
  }
};

// 📊 Get All Admins (Super Admin Only)
const getAllAdmins = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      type = '',
      isActive = ''
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Search filter
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { appId: { $regex: search, $options: 'i' } }
      ];
    }

    // Type filter
    if (type) {
      filter.type = type;
    }

    // Active status filter
    if (isActive !== '') {
      filter.isActive = isActive === 'true';
    }

    // Sort configuration
    const sort = { createdAt: -1 };

    // Execute query with pagination
    const admins = await Admin.find(filter)
      .select('-password') // Exclude password
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count for pagination
    const totalAdmins = await Admin.countDocuments(filter);
    const totalPages = Math.ceil(totalAdmins / limit);

    res.status(200).json({
      success: true,
      message: 'Admins fetched successfully',
      data: {
        admins,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalAdmins,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all admins error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching admins'
    });
  }
};

// 🗑️ Delete Admin (Super Admin Only)
const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent super admin from deleting themselves
    if (id === req.admin.adminId) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account"
      });
    }

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    // Prevent deletion of the only super admin
    if (admin.type === 'super-admin') {
      const superAdminCount = await Admin.countDocuments({ type: 'super-admin' });
      if (superAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: "Cannot delete the only super admin account"
        });
      }
    }

    await Admin.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Admin deleted successfully"
    });

  } catch (error) {
    console.error("Delete admin error:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID format"
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while deleting admin"
    });
  }
};

// 🔄 Update Admin by Super Admin
const updateAdminBySuperAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      username,
      type,
      permissions,
      isActive,
      appId
    } = req.body;

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    // Prevent self-modification of critical fields
    if (id === req.admin.adminId) {
      if (type && type !== 'super-admin') {
        return res.status(400).json({
          success: false,
          message: "You cannot change your own admin type"
        });
      }
      
      if (isActive === false) {
        return res.status(400).json({
          success: false,
          message: "You cannot deactivate your own account"
        });
      }
    }

    // Update fields
    if (username && username !== admin.username) {
      const existingAdmin = await Admin.findOne({ 
        username: username.toLowerCase().trim(),
        _id: { $ne: id }
      });
      
      if (existingAdmin) {
        return res.status(409).json({
          success: false,
          message: "Username already exists"
        });
      }
      admin.username = username.toLowerCase().trim();
    }

    if (appId && appId !== admin.appId) {
      const existingAppId = await Admin.findOne({ 
        appId: appId.trim(),
        _id: { $ne: id }
      });
      
      if (existingAppId) {
        return res.status(409).json({
          success: false,
          message: "App ID already exists"
        });
      }
      admin.appId = appId.trim();
    }

    if (type && ['super-admin', 'admin'].includes(type)) {
      // Prevent changing the only super admin to admin
      if (admin.type === 'super-admin' && type === 'admin') {
        const superAdminCount = await Admin.countDocuments({ type: 'super-admin' });
        if (superAdminCount <= 1) {
          return res.status(400).json({
            success: false,
            message: "Cannot change the only super admin to admin"
          });
        }
      }
      admin.type = type;
    }

    if (Array.isArray(permissions)) {
      admin.permissions = permissions;
    }

    if (typeof isActive === 'boolean') {
      admin.isActive = isActive;
    }

    await admin.save();

    res.status(200).json({
      success: true,
      message: "Admin updated successfully",
      admin
    });

  } catch (error) {
    console.error("Update admin error:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID format"
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username or App ID already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while updating admin"
    });
  }
};

module.exports = {
  createFirstSuperAdmin,
  createSuperAdmin,
  checkSuperAdminSetup,
  getAllAdmins,
  deleteAdmin,
  updateAdminBySuperAdmin
};