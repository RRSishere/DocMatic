// DocMatic/backend/src/middlewares/authMiddleware.js
const jwtUtils = require('../utils/jwtUtils'); // For JWT verification
const User = require('../models/User'); // To fetch user details
const Role = require('../models/Role'); // To get role name

/**
 * Middleware to authenticate user via JWT token.
 * Populates req.user with id, email, and role name.
 */
exports.authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authentication token required.' });
    }

    const token = authHeader.split(' ')[1]; // Get the token part

    try {
        const decoded = jwtUtils.verifyToken(token); // Verify and decode the token
        
        // Fetch user from DB to ensure they still exist and get latest role
        const user = await User.findByPk(decoded.id, {
            include: [{ model: Role, as: 'role', attributes: ['name'] }]
        });

        if (!user) {
            return res.status(401).json({ message: 'User not found.' });
        }

        // Attach user info to the request object
        req.user = {
            id: user.id,
            email: user.email,
            role: user.role.name // Store role name directly
        };
        next(); // Proceed to the next middleware/controller
    } catch (error) {
        console.error("Authentication error:", error.message);
        return res.status(401).json({ message: error.message || 'Invalid or expired token.' });
    }
};

/**
 * Middleware to authorize user based on allowed roles.
 * @param {string[]} allowedRoles - An array of role names that are allowed to access the route.
 */
exports.authorize = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(401).json({ message: 'Authentication required.' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Forbidden: You do not have permission to access this resource.' });
        }
        next(); // User is authorized, proceed
    };
};