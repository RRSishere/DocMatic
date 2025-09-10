
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authControllers.js');  


router.post('/login', authController.login);


router.post('/2fa/verify', authController.verify2FA);


router.post('/2fa/resend', authController.resendOTP);

//router.post('/refresh-token', authController.refreshToken); 


module.exports = router;