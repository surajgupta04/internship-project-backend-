// controllers/authController.js
const User = require('../../models/User');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

// 🔑 Generate JWT
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// 🧩 Register User - Only basic info
const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Validation
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists.'
      });
    }

    // Generate unique referral code
    const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // Create user with only basic info
    const newUser = new User({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      referralCode,
      lastLoginIP: req.ip,
      deviceInfo: req.headers['user-agent'] || 'unknown'
    });

    await newUser.save();

    const token = generateToken(newUser._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: newUser
    });

  } catch (error) {
    console.error('Registration error:', error);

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
      message: 'Server error during registration.'
    });
  }
};

// 🧩 Login User
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    if (user.status !== 'active') {
      // Only allow login if the purpose is to reactivate account or reset password
      return res.status(403).json({
        success: false,
        message: "Account is inactive. Please reactivate your account or reset password.",
        canReactivate: true,
      });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Update login info
    user.lastLoginAt = new Date();
    user.lastLoginIP = req.ip;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login.'
    });
  }
};

// 👤 Get Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile.'
    });
  }
};

// ✏️ Update Profile - Complete profile update
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId; // From auth middleware
    const {
      fullName,
      phone,
      email,
      gender,
      dob,
      address,
      city,
      state,
      country,
      postalCode,
      newsletterSubscribed
    } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Check if phone is being updated and if it's already taken
    if (phone && phone !== user.phone) {
      const phoneExists = await User.findOne({
        phone,
        _id: { $ne: userId }
      });
      if (phoneExists) {
        return res.status(409).json({
          success: false,
          message: "Phone number already exists"
        });
      }
    }

    // Update fields
    const allowedUpdates = {
      fullName, email, phone, gender, dob, address,
      city, state, country, postalCode, newsletterSubscribed
    };

    Object.keys(allowedUpdates).forEach(key => {
      if (allowedUpdates[key] !== undefined) {
        user[key] = key === 'fullName' ? allowedUpdates[key].trim() : allowedUpdates[key];
      }
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user
    });

  } catch (error) {
    console.error("Update profile error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Phone number already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while updating profile"
    });
  }
};

// 🗑️ Delete Account (Soft or Hard Delete)
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.userId; // From JWT middleware
    const { type } = req.query; // optional: ?type=soft or ?type=hard

    const { password } = req.body;
    const user = await User.findById(userId).select('+password');

    //check password before delete account
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Invalid password" });


    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // If user wants to just deactivate instead of delete permanently
    if (type === "soft") {
      user.status = "inactive";
      await user.save();

      return res.status(200).json({
        success: true,
        message: "Account deactivated successfully. You can reactivate later.",
      });
    }

    // Otherwise delete permanently
    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: "Account deleted permanently.",
    });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while deleting account",
    });
  }
};

const reactivateAccount = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required to reactivate account.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user.status === 'active') {
      return res.status(400).json({
        success: false,
        message: 'Account is already active.'
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password.'
      });
    }

    // Reactivate account
    user.status = 'active';
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Your account has been reactivated successfully.',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        status: user.status,
      }
    });

  } catch (error) {
    console.error('Reactivate account error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while reactivating account.'
    });
  }
};


const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Generate a reset token (valid for 15 min)
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    // ✅ Setup Nodemailer with Gmail
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: true, // true for 465
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const resetURL = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${email}`;

    const mailOptions = {
      from: `"Cloth Ecom" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Password Reset Request",
      html: `
        <p>Hello ${user.fullName},</p>
        <p>You requested a password reset. Click the link below to reset your password. This link is valid for 15 minutes.</p>
        <a href="${resetURL}">Reset Password</a>
        <p>If you did not request this, please ignore this email.</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({
      success: true,
      message: "Password reset link sent to email.",
    });

  } catch (error) {
    console.error("Request password reset error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



const resetPassword = async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({ success: false, message: "Email, token, and new password are required" });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    }).select('+password');

    if (!user) return res.status(400).json({ success: false, message: "Invalid or expired token" });

    // Update password
    user.password = newPassword;

    // Reactivate account if it was inactive
    if (user.status !== 'active') {
      user.status = 'active';
    }

    // Clear reset token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully and account activated",
    });

  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// 🔍 Check if User Exists
const checkUserExists = async (req, res) => {
  try {
    const { email, phone } = req.query; // Using query params instead of body for GET requests

    if (!email && !phone) {
      return res.status(400).json({
        success: false,
        message: 'Email or phone required.'
      });
    }

    const query = {};
    if (email) query.email = email.toLowerCase();
    if (phone) query.phone = phone;

    const existingUser = await User.findOne(query);
    res.status(200).json({
      success: true,
      exists: !!existingUser
    });
  } catch (error) {
    console.error('Check user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error.'
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  checkUserExists,
  deleteAccount,
  reactivateAccount,
  requestPasswordReset,
  resetPassword
};
