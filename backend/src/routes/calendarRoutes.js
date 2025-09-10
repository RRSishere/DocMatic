// DocMatic/backend/src/routes/calendarRoutes.js
const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');
const authMiddleware = require('../middlewares/authMiddleware');

// POST /api/calendar/events - Create a new calendar event
router.post('/', authMiddleware.authenticate, authMiddleware.authorize(['Admin', 'Manager', 'Examiner', 'AAA Assignee']), calendarController.createCalendarEvent);

// GET /api/calendar/events - Get calendar events
router.get('/', authMiddleware.authenticate, calendarController.getCalendarEvents);

module.exports = router;