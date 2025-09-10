// DocMatic/backend/src/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');

// GET /api/users - Get all users (Admin/Super Admin only)
router.get('/', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Super Admin']), userController.getAllUsers);

// POST /api/users - Create a new user (Admin/Super Admin only, for internal users)
// Note: Claimant/Carrier self-signup uses this same endpoint but might have different auth rules
router.post('/', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Super Admin']), userController.createUser);

// GET /api/users/me - Get current user's profile
router.get('/me', authMiddleware.authenticate, userController.getCurrentUser);

// PUT /api/users/:id - Update user details
router.put('/:id', authMiddleware.authenticate, userController.updateUser); // Authorization handled within controller

router.get('/roles', authMiddleware.authenticate, userController.getAllRoles); // NEW ROUTE


module.exports = router;