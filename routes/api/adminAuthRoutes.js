const express = require('express');
const router = express.Router();
const {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  getAdminProfile,
  updateAdminProfile,
  checkAdminExists
} = require('../../controllers/admin/adminAuthController');

const {
  createFirstSuperAdmin,
  createSuperAdmin,
  checkSuperAdminSetup,
  getAllAdmins,
  deleteAdmin,
  updateAdminBySuperAdmin
} = require('../../controllers/admin/superAdminController');

const { adminProtect, superAdmin, adminOrSuperAdmin } = require('../../middleware/auth');

// Public routes
router.post('/login', loginAdmin);
router.get('/check', checkAdminExists);
router.get('/setup-check', checkSuperAdminSetup);
router.post('/setup', createFirstSuperAdmin); // Initial setup route

// Protected routes (require admin authentication)
router.use(adminProtect);

router.get('/profile', getAdminProfile);
router.put('/profile', updateAdminProfile);
router.post('/logout', logoutAdmin);

// Super admin only routes
router.post('/register', superAdmin, registerAdmin);
router.post('/create-super-admin', superAdmin, createSuperAdmin);
router.get('/admins', superAdmin, getAllAdmins);
router.put('/admins/:id', superAdmin, updateAdminBySuperAdmin);
router.delete('/admins/:id', superAdmin, deleteAdmin);

module.exports = router;