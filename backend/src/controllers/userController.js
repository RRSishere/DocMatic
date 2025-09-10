// DocMatic/backend/src/controllers/userController.js
const User = require('../models/User');
const Role = require('../models/Role');
// Add other models if needed for user details (e.g., Employee, Insurer, Claimant, Arbitrator)
// const Employee = require('../models/Employee');
// const Insurer = require('../models/Insurer');
// const Claimant = require('../models/Claimant');
const { Op } = require('sequelize');
const { hashPassword } = require('../utils/passwordUtils');

/**
 * Retrieves a list of all users, with filtering and pagination.
 * @route GET /api/users
 * @access Admin, Super Admin
 */
exports.getAllUsers = async (req, res, next) => {
    try {
        const { roleId, email, page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = {};
        if (roleId) {
            whereClause.role_id = roleId;
        }
        if (email) {
            whereClause.email = { [Op.like]: `%${email}%` };
        }

        const { count, rows } = await User.findAndCountAll({
            where: whereClause,
            include: [{ model: Role, as: 'role', attributes: ['name'] }], // Include role name
            limit: parseInt(limit),
            offset: parseInt(offset),
            attributes: { exclude: ['password', 'two_factor_secret'] } // Exclude sensitive fields
        });

        // Map rows to flatten role name directly into user object
        const users = rows.map(user => ({
            id: user.id,
            firstname: user.firstname,
            midname: user.midname,
            lastname: user.lastname,
            email: user.email,
            phone: user.phone,
            address: user.address,
            role: user.role ? user.role.name : null, // Flatten role name
            roleId: user.role_id,
            twoFactorEnabled: user.two_factor_enabled,
            createdAt: user.created_at,
            updatedAt: user.updated_at
            // For employeeId, you'd need to join with Employee model and select emp_id
            // For insurerId, you'd need to join with Insurer model and select insurer_id
            // Example: empId: user.employeeProfile ? user.employeeProfile.emp_id : null,
        }));

        res.status(200).json(users); // Return array of users
    } catch (error) {
        console.error("Error fetching users:", error);
        next(error);
    }
};

/**
 * Creates a new user account.
 * @route POST /api/users
 * @access Admin, Super Admin (for internal users)
 */
exports.createUser = async (req, res, next) => {
    const { firstname, midname, lastname, phone, email, address, password, roleId } = req.body;
    try {
        const hashedPassword = await hashPassword(password);
        const newUser = await User.create({
            firstname, midname, lastname, phone, email, address,
            password: hashedPassword, role_id: roleId,
            two_factor_enabled: false, // Default for new users
            two_factor_secret: null
        });
        // You would also link to Employee, Claimant, Insurer, Arbitrator here based on roleId
        res.status(201).json({ message: 'User created successfully', user: newUser });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: 'Email already exists.' });
        }
        console.error("Error creating user:", error);
        next(error);
    }
};

/**
 * Updates an existing user's details.
 * @route PUT /api/users/:id
 * @access Authenticated (own profile), Admin, Super Admin (for others)
 */
exports.updateUser = async (req, res, next) => {
    const { id } = req.params;
    const { firstname, midname, lastname, phone, email, address, password, roleId, two_factor_enabled } = req.body;
    try {
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }
        // Basic authorization check: Admin can update any user, user can update self (excluding role/2FA if not admin)
        if (req.user.id !== user.id && req.user.role !== 'Admin' && req.user.role !== 'Super Admin') {
            return res.status(403).json({ message: 'Forbidden: Not authorized to update this user.' });
        }

        user.firstname = firstname || user.firstname;
        user.midname = midname || user.midname;
        user.lastname = lastname || user.lastname;
        user.phone = phone || user.phone;
        user.email = email || user.email;
        user.address = address || user.address;
        if (password) {
            user.password = await hashPassword(password);
        }
        // Only Admin/Super Admin can change roleId or 2FA status
        if (req.user.role === 'Admin' || req.user.role === 'Super Admin') {
            user.role_id = roleId || user.role_id;
            user.two_factor_enabled = typeof two_factor_enabled === 'boolean' ? two_factor_enabled : user.two_factor_enabled;

            // Update Employee profile if applicable
            if (user.employeeProfile) {
                user.employeeProfile.emp_id = empId || user.employeeProfile.emp_id;
                await user.employeeProfile.save();
            } else if (['Admin', 'Manager', 'Examiner', 'Super Admin'].includes(user.role.name) && empId) {
                // If user is now an employee role but had no employeeProfile, create one
                await Employee.create({ user_id: user.id, emp_id: empId });
            }
        }
        await user.save();
        res.status(200).json({ message: 'User updated successfully', user: user });
    } catch (error) {
        console.error("Error updating user:", error);
        next(error);
    }
};

/**
 * Retrieves the profile details of the currently authenticated user.
 * @route GET /api/users/me
 * @access Authenticated
 */
exports.getCurrentUser = async (req, res, next) => {
    // req.user is populated by authMiddleware
    try {
        const user = await User.findByPk(req.user.id, {
            include: [{ model: Role, as: 'role', attributes: ['name'] }],
            attributes: { exclude: ['password', 'two_factor_secret'] }
        });
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }
        res.status(200).json({
            id: user.id,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            phone: user.phone,
            address: user.address,
            role: user.role ? user.role.name : null,
            twoFactorEnabled: user.two_factor_enabled,
            empId: user.employeeProfile ? user.employeeProfile.emp_id : null 
        });
    } catch (error) {
        console.error("Error getting current user:", error);
        next(error);
    }
};



exports.getAllRoles = async (req, res, next) => {
    try {
        const roles = await Role.findAll({
            attributes: ['id', 'name'] // Only fetch ID and name
        });
        res.status(200).json(roles);
    } catch (error) {
        console.error("Error fetching roles:", error);
        next(error);
    }
}
