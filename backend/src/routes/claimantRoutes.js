const express = require('express');
const router = express.Router();
const { signupClaimant } = require('../controllers/claimantSignupController.cjs');

// POST /api/claimant/signup
router.post('/signup', signupClaimant);

module.exports = router;
