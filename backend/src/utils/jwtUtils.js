// DocMatic/backend/src/utils/jwtUtils.js
const jwt = require('jsonwebtoken'); // This package needs to be installed
require('dotenv').config({ path: '../../.env' }); // Adjust path to your backend root .env file

const JWT_SECRET = process.env.JWT_SECRET;
const ACCESS_TOKEN_EXPIRATION = process.env.JWT_ACCESS_TOKEN_EXPIRATION || '1h'; // Default to 1 hour
//const REFRESH_TOKEN_EXPIRATION = process.env.JWT_REFRESH_TOKEN_EXPIRATION || '7d'; // Default to 7 days

/**
 * Generates an access token for a user.
 * @param {number} userId - The ID of the user.
 * @param {string} roleName - The role name of the user.
 * @returns {string} The generated JWT access token.
 */
exports.generateAccessToken = (userId, roleName) => {
    return jwt.sign({ id: userId, role: roleName }, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRATION });
};

/**
 * Generates a refresh token for a user.
 * @param {number} userId - The ID of the user.
 * @returns {string} The generated JWT refresh token.
 */
// exports.generateRefreshToken = (userId) => {
//     return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRATION });
// };

/**
 * Verifies a JWT token.
 * @param {string} token - The JWT token to verify.
 * @returns {object} The decoded payload if valid.
 * @throws {Error} If the token is invalid or expired.
 */
exports.verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        // Handle specific JWT errors like TokenExpiredError, JsonWebTokenError
        throw new Error('Invalid or expired token.');
    }
};