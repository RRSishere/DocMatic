// DocMatic/backend/src/routes/caseRoutes.js
const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const authMiddleware = require('../middlewares/authMiddleware');

// GET /api/cases - Get all cases
router.get('/', authMiddleware.authenticate, caseController.getAllCases);

// POST /api/cases - File a new case (assuming this is separate or handled by another controller)
// router.post('/', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Manager', 'Examiner', 'Claimant']), caseController.fileNewCase);

// GET /api/cases/:id - Get case by ID
router.get('/:id', authMiddleware.authenticate, caseController.getCaseById); // Assuming getCaseById exists

// PUT /api/cases/:id - Update case details
//router.put('/:id', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Manager', 'Examiner']), caseController.updateCase); // Assuming updateCase exists

// POST /api/cases/:id/assign - Assign users to a case
router.post('/:id/assign', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Manager']), caseController.assignCase); // NEW ROUTE

module.exports = router;