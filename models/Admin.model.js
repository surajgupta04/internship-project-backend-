const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    lowercase: true
  },
  password: { 
    type: String, 
    required: true,
    minlength: 6
  },
  type: { 
    type: String, 
    enum: ["super-admin", "admin"], 
    default: "admin" 
  },
  appId: { 
    type: String, 
    required: true 
  },
  permissions: { 
    type: [String], 
    default: [] 
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLoginAt: {
    type: Date
  },
  lastLoginIP: {
    type: String
  },
  registeredAt: {
    type: Date,
    default: Date.now
  },
}, {
  timestamps: true
});

// 🔒 Password Hash Middleware
adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔑 Compare Password Method
adminSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// 🧹 Remove password from JSON responses
adminSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("Admin", adminSchema, "adminRegister");