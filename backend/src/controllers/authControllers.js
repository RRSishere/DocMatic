// DocMatic/backend/src/controllers/authControllers.js
const User = require('../models/User');
const Role = require('../models/Role');
const Auth = require('../models/Auth');
const { comparePasswords } = require('../utils/passwordUtils'); // Correctly imported
const { generateAccessToken,verifyToken} = require('../utils/jwtUtils');
const otpService = require('../services/otpService');
const { Op } = require('sequelize');

const twoFactorSessions = new Map();

exports. login = async (req, res) => { // Removed 'next' from signature as it's not used in this simplified catch
    const { email, password } = req.body;

    try {
        // FIX 1: Use User.findOne with a where clause to find by email
        const user = await User.findOne({
            where: { email },
            include: [{ model: Role, as: 'role' }] // Include role to access user.role.name later
        });

        // FIX 2: Use comparePasswords from passwordUtils.js
        if (!user || !(await comparePasswords(password, user.password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        

        if (user.two_factor_enabled) {
            const { otp, secret } = otpService.generateOtp();
            const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

            // Store the secret (not raw OTP) for verification
            twoFactorSessions.set(user.id, { otpSecret: secret, expiresAt, email: user.email });

            await otpService.sendOtp(user.email, otp);

            return res.status(200).json({
                message: 'Two-factor authentication required. OTP sent to your email.',
                twoFactorRequired: true, // Signal to frontend that 2FA is needed
                userId: user.id // Pass user ID for 2FA verification
            });
        }

        // If 2FA not enabled, proceed with normal login
        const accessToken = generateAccessToken(user.id, user.role.name);
        //const refreshToken = generateRefreshToken(user.id);

        // Update refresh token and last_login in Auth table
        const [authRecord, created] = await Auth.findOrCreate({
            where: { user_id: user.id },
            defaults: {last_login: new Date() }
        });
        if (!created) {
            //authRecord.refresh_token = refreshToken;
            authRecord.last_login = new Date();
            await authRecord.save();
        }

        res.status(200).json({
            accessToken,
            //refreshToken,
            user: { // Return a clean user object to frontend
                id: user.id,
                firstname: user.firstname,
                lastname: user.lastname,
                email: user.email,
                role: user.role.name // Access role name correctly
            }
        });
    } catch (err) {
        console.error("Login error:", err);
        // Ensure error is passed to Express's global error handler if 'next' is used
        res.status(500).json({ message: 'Error during login', error: err.message });
    }
};

exports.verify2FA = async (req, res, next) => {
    const { userId, otp } = req.body;

    try {
        const sessionData = twoFactorSessions.get(userId);

        if (!sessionData || new Date() > sessionData.expiresAt) {
            twoFactorSessions.delete(userId); // Clear expired session
            return res.status(400).json({ message: 'OTP session expired or invalid. Please try logging in again.' });
        }

        // Verify OTP
        if (!otpService.verifyOtp(otp, sessionData.otpSecret)) {
            return res.status(400).json({ message: 'Invalid OTP.' });
        }

        twoFactorSessions.delete(userId); // Clear session data after success

        const user = await User.findByPk(userId, {
            include: [{ model: Role, as: 'role' }]
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // ✅ Only generate access token
        const accessToken = generateAccessToken(user.id, user.role.name);

        // Update or create auth record (without refresh token)
        const [authRecord, created] = await Auth.findOrCreate({
            where: { user_id: user.id },
            defaults: { last_login: new Date() }
        });
        if (!created) {
            authRecord.last_login = new Date();
            await authRecord.save();
        }

        // ✅ Respond without refreshToken
        res.status(200).json({
            accessToken,
            user: {
                id: user.id,
                firstname: user.firstname,
                lastname: user.lastname,
                email: user.email,
                role: user.role.name
            }
        });
    } catch (err) {
        console.error("2FA verification error:", err);
        res.status(500).json({ message: 'Error during 2FA verification', error: err.message });
    }
};


exports. resendOTP = async (req, res) => { // Removed 'next' from signature
    const { userId } = req.body;

    try {
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const existingSession = twoFactorSessions.get(user.id);
        // Allow resend if no session or if current OTP is expired (5 min) + 1 min cooldown
        if (existingSession && existingSession.expiresAt > new Date(Date.now() - 60 * 1000 + 5 * 60 * 1000)) {
             return res.status(429).json({ message: 'Please wait before resending OTP.' });
        }

        const { otp, secret } = otpService.generateOtp();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Store the new secret for verification
        twoFactorSessions.set(user.id, { otpSecret: secret, expiresAt, email: user.email });

        await otpService.sendOtp(user.email, otp);

        res.status(200).json({ message: 'A new OTP has been sent to your email.' });

    } catch (err) {
        console.error("Resend OTP error:", err);
        res.status(500).json({ message: 'Error during OTP resend', error: err.message });
    }
};

// exports.refreshToken = async (req, res, next) => {
//     const { refreshToken } = req.body;
//     console.log("--- Refresh Token Debug ---");
//     console.log("1. Backend: Refresh token request received.");
//     console.log("2. Received refresh token from frontend:", refreshToken);

//     try {
//         const decoded = verifyToken(refreshToken); // This is where JWT verification happens
//         console.log("3. Refresh token decoded successfully. User ID:", decoded.id, "Role:", decoded.role);

//         const user = await User.findByPk(decoded.id, {
//             include: [{ model: Role, as: 'role' }]
//         });
//         if (!user) {
//             console.log("4. Refresh Failed: User not found for decoded ID:", decoded.id);
//             return res.status(401).json({ message: 'User not found.' });
//         }
//         console.log("5. User found in DB:", user.email);

//         const authRecord = await Auth.findOne({ where: { user_id: user.id } });
//         console.log("6. Auth record from DB:", authRecord ? `token present: ${!!authRecord.refresh_token}` : "Not found");
//         console.log("7. Stored refresh token in DB:", authRecord?.refresh_token); // Use optional chaining for safety

//         if (!authRecord || authRecord.refresh_token !== refreshToken) {
//             console.log("8. Refresh Failed: Token mismatch or auth record not found for user_id:", user.id);
//             return res.status(401).json({ message: 'Invalid refresh token.' });
//         }
//         console.log("9. Refresh token matched DB record.");

//         const newAccessToken = generateAccessToken(user.id, user.role.name);
//         const newRefreshToken = generateRefreshToken(user.id);
//         console.log("10. New tokens generated.");

//         authRecord.refresh_token = newRefreshToken;
//         authRecord.last_login = new Date();
//         await authRecord.save();
//         console.log("11. Auth record updated in DB.");

//         console.log("12. Refresh Successful: New tokens issued for user_id:", user.id);
//         res.status(200).json({
//             accessToken: newAccessToken,
//             refreshToken: newRefreshToken,
//             user: {
//                 id: user.id,
//                 firstname: user.firstname,
//                 lastname: user.lastname,
//                 email: user.email,
//                 role: user.role.name
//             }
//         });

//     } catch (error) {
//         console.error("--- Refresh Token ERROR ---");
//         console.error("Backend: Refresh token processing error:", error);
//         if (error.name === 'TokenExpiredError') {
//             console.error("Reason: Refresh token expired.");
//             return res.status(401).json({ message: 'Refresh token expired. Please log in again.' });
//         }
//         console.error("Reason: Generic JWT error or other backend issue.");
//         return res.status(401).json({ message: error.message || 'Invalid or expired refresh token.' });
//     } finally {
//         console.log("--- End Refresh Token Debug ---");
//     }
// };


exports.logout = async (req, res, next) => {
    // This assumes you have an authentication middleware that populates req.user
    // and that the refresh token is passed in the request body/header or retrieved from DB.
    // For simplicity, we'll just clear the refresh token for the logged-in user.
    try {
        const userId = req.user.id; // Assuming user ID is available from auth middleware

        const authRecord = await Auth.findOne({ where: { user_id: userId } });
        if (authRecord) {
            authRecord.refresh_token = null; // Clear the refresh token
            authRecord.last_login = null; // Optionally clear last login
            await authRecord.save();
        }

        res.status(204).send(); // No content, successful logout
    } catch (error) {
        console.error("Logout error:", error);
        next(error);
    }
};

//module.exports = { login,resendOTP,verify2FA ,refreshToken, logout };