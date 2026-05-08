const User = require('../../models/User');

// 👥 Get All Users (Admin Only)
const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = '',
      role = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Search filter
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status) {
      filter.status = status;
    }

    // Role filter
    if (role) {
      filter.role = role;
    }

    // Sort configuration
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const users = await User.find(filter)
      .select('-password') // Exclude password
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count for pagination
    const totalUsers = await User.countDocuments(filter);
    const totalPages = Math.ceil(totalUsers / limit);

    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalUsers,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// 👤 Get User by ID (Admin Only)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User fetched successfully',
      user
    });

  } catch (error) {
    console.error('Get user by ID error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while fetching user'
    });
  }
};

// ✏️ Update User by Admin
const updateUserByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fullName,
      phone,
      gender,
      dob,
      address,
      city,
      state,
      country,
      postalCode,
      newsletterSubscribed,
      role,
      status
    } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Check if phone is being updated and if it's already taken by another user
    if (phone && phone !== user.phone) {
      const phoneExists = await User.findOne({ 
        phone, 
        _id: { $ne: id } 
      });
      if (phoneExists) {
        return res.status(409).json({
          success: false,
          message: "Phone number already exists"
        });
      }
    }

    // Update basic fields
    const allowedUpdates = {
      fullName, phone, gender, dob, address, 
      city, state, country, postalCode, newsletterSubscribed
    };

    Object.keys(allowedUpdates).forEach(key => {
      if (allowedUpdates[key] !== undefined) {
        user[key] = key === 'fullName' ? allowedUpdates[key].trim() : allowedUpdates[key];
      }
    });

    // Admin only fields
    if (role && ['user', 'admin'].includes(role)) {
      user.role = role;
    }

    if (status && ['active', 'inactive', 'blocked'].includes(status)) {
      user.status = status;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user
    });

  } catch (error) {
    console.error("Update user by admin error:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format"
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Phone number already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while updating user"
    });
  }
};

// 🗑️ Delete User (Admin Only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (id === req.user.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account"
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Optional: Check if user is super admin (prevent deletion)
    if (user.role === 'super-admin') {
      return res.status(403).json({
        success: false,
        message: "Cannot delete super admin account"
      });
    }

    // Soft delete (recommended) - Update status to inactive
    // user.status = 'inactive';
    // await user.save();

    // Or hard delete (permanent)
    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });

  } catch (error) {
    console.error("Delete user error:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format"
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while deleting user"
    });
  }
};

// 🔄 Bulk Actions (Delete multiple users)
const bulkActionUsers = async (req, res) => {
  try {
    const { action, userIds } = req.body;

    if (!action || !userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Action and user IDs array are required"
      });
    }

    // Prevent admin from performing actions on themselves
    if (userIds.includes(req.user.userId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot perform this action on your own account"
      });
    }

    let result;
    let message = '';

    switch (action) {
      case 'delete':
        result = await User.deleteMany({ 
          _id: { $in: userIds },
          role: { $ne: 'super-admin' } // Prevent super admin deletion
        });
        message = `${result.deletedCount} users deleted successfully`;
        break;

      case 'activate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { $set: { status: 'active' } }
        );
        message = `${result.modifiedCount} users activated successfully`;
        break;

      case 'deactivate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { $set: { status: 'inactive' } }
        );
        message = `${result.modifiedCount} users deactivated successfully`;
        break;

      case 'block':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { $set: { status: 'blocked' } }
        );
        message = `${result.modifiedCount} users blocked successfully`;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: "Invalid action. Use: delete, activate, deactivate, or block"
        });
    }

    res.status(200).json({
      success: true,
      message
    });

  } catch (error) {
    console.error("Bulk action error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while performing bulk action"
    });
  }
};

// 📊 Get User Statistics (Admin Only)
const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const inactiveUsers = await User.countDocuments({ status: 'inactive' });
    const blockedUsers = await User.countDocuments({ status: 'blocked' });
    const adminUsers = await User.countDocuments({ role: 'admin' });
    const regularUsers = await User.countDocuments({ role: 'user' });

    // New users in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    res.status(200).json({
      success: true,
      message: 'User statistics fetched successfully',
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        blockedUsers,
        adminUsers,
        regularUsers,
        newUsersThisMonth
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user statistics'
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserByAdmin,
  deleteUser,
  bulkActionUsers,
  getUserStats
};