const express = require('express');
const router = express.Router();
const { register, login, checkUserExists, getProfile, updateProfile, deleteAccount, reactivateAccount, requestPasswordReset, resetPassword } = require('../../controllers/auth/authController');
const {
  getAllUsers,
  getUserById,
  updateUserByAdmin,
  deleteUser,
  bulkActionUsers,
  getUserStats
} = require('../../controllers/admin/userManagement');
const { authMiddleware, adminMiddleware } = require('../../middleware/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/check-user', checkUserExists);

//User routes
router.put('/update', authMiddleware, updateProfile)
router.delete("/delete", authMiddleware, deleteAccount);
router.post("/reactivate", reactivateAccount);// activate user just providing email and passowrd neccessary
router.post("/request-reset-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

// Protected routes
router.get('/profile', authMiddleware, getProfile);


router.use(adminMiddleware)
// User management routes for admin
router.get('/', getAllUsers);
router.get('/stats', getUserStats);
router.get('/:id', getUserById);
router.put('/:id', updateUserByAdmin);
router.delete('/:id', deleteUser);
router.post('/bulk-actions', bulkActionUsers);

module.exports = router;