// DocMatic/backend/src/routes/reportRoutes.js
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middlewares/authMiddleware');

// Route for Case Summary KPIs (Filing, Conciliation, etc.)
router.get('/case-summary-kpis', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Super Admin', 'Manager', 'Examiner']), reportController.getCaseSummaryKpis);

// Route for Due Summary KPIs (Carrier Response, Hearings) AND Defense Summary KPIs (DP in Review, DP Uploaded)
router.get('/due-summary-kpis', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Super Admin', 'Manager', 'Examiner']), reportController.getDueSummaryKpis);

module.exports = router;