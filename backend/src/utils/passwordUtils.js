// DocMatic/backend/src/utils/passwordUtils.js
const bcrypt = require('bcryptjs'); // This package needs to be installed

const SALT_ROUNDS = 10; // Cost factor for hashing (higher is more secure but slower)

/**
 * Hashes a plain-text password.
 * @param {string} password - The plain-text password to hash.
 * @returns {Promise<string>} The hashed password.
 */
exports.hashPassword = async (password) => {
    return await bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compares a plain-text password with a hashed password.
 * @param {string} plainPassword - The plain-text password.
 * @param {string} hashedPassword - The hashed password from the database.
 * @returns {Promise<boolean>} True if passwords match, false otherwise.
 */
exports.comparePasswords = async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
};