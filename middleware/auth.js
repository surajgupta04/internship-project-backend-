const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin.model')

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided."
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Token is invalid - user not found"
      });
    }

    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: "Your account has been deactivated"
      });
    }

    req.user = {
      userId: user._id,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: "Token is invalid or expired"
    });
  }
};

const adminMiddleware = (req, res, next) => {
  try {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }
  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in admin authorization.'
    });
  }
};

const adminProtect = async (req, res, next) => {
  try {

    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else {
      console.log('❌ No Bearer token found in headers');
    }

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const JWT_SECRET = process.env.JWT_SECRET;
    console.log('🔐 JWT_SECRET length:', JWT_SECRET ? JWT_SECRET.length : 'Not set');

    if (!JWT_SECRET) {
      console.log('❌ JWT_SECRET is not configured');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error.'
      });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      // console.log('✅ Token decoded successfully:', {
      //   adminId: decoded.adminId,
      //   type: decoded.type,
      //   isAdmin: decoded.isAdmin
      // });

      // Check if it's an admin token
      if (!decoded.isAdmin) {
        console.log('❌ Not an admin token - isAdmin flag missing or false');
        return res.status(401).json({
          success: false,
          message: 'Invalid token. Admin access required.'
        });
      }

      // console.log('🔍 Finding admin in database...');
      const admin = await Admin.findById(decoded.adminId);
      if (!admin) {
        console.log('❌ Admin not found in database for ID:', decoded.adminId);
        return res.status(401).json({
          success: false,
          message: 'Admin not found. Token is invalid.'
        });
      }

      if (!admin.isActive) {
        console.log('❌ Admin account is inactive');
        return res.status(401).json({
          success: false,
          message: 'Admin account is deactivated.'
        });
      }

      req.admin = { 
        adminId: decoded.adminId,
        type: decoded.type,
        permissions: admin.permissions
      };
      
      console.log('✅ Admin authenticated successfully:', {
        adminId: req.admin.adminId,
        type: req.admin.type
      });
      next();
      
    } catch (jwtError) {
      console.log('❌ JWT verification failed:', jwtError.message);
      console.log('🔍 JWT Error details:', jwtError);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }
  } catch (error) {
    console.error('💥 Admin auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in admin authentication.'
    });
  }
};


// Super Admin Middleware
const superAdmin = async (req, res, next) => {
  try {
    // console.log('👑 Super Admin Middleware Triggered');
    // console.log('🔍 req.admin:', req.admin);
    
    if (req.admin && req.admin.type === 'super-admin') {
      // console.log('✅ Super admin access granted');
      next();
    } else {
      console.log('❌ Super admin access denied - req.admin:', req.admin);
      console.log('❌ Expected type: super-admin, Got:', req.admin?.type);
      return res.status(403).json({
        success: false,
        message: 'Access denied. Super admin privileges required.'
      });
    }
  } catch (error) {
    console.error('💥 Super admin middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in super admin authorization.'
    });
  }
};


// Admin or Super Admin Middleware
const adminOrSuperAdmin = async (req, res, next) => {
  try {
    if (req.admin && (req.admin.type === 'admin' || req.admin.type === 'super-admin')) {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }
  } catch (error) {
    console.error('Admin or super admin middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in authorization.'
    });
  }
};


module.exports = { authMiddleware, adminMiddleware, adminProtect, superAdmin, adminOrSuperAdmin };