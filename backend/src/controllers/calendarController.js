// DocMatic/backend/src/controllers/calendarController.js
const { Op } = require('sequelize'); 
const CalendarEvent = require('../models/CalendarEvent'); 
const Case = require('../models/Case'); 
const Claimant = require('../models/Claimant'); 

/**
 * Creates a new calendar event.
 * @route POST /api/calendar/events
 * @access Admin, Manager, Examiner, AAA Assignee
 */
exports.createCalendarEvent = async (req, res, next) => {
  const { caseId, title, description, eventDate } = req.body;
  const createdByUserId = req.user.id; // req.user populated by auth middleware

  try {
    // Verify if caseId exists
    const existingCase = await Case.findByPk(caseId);
    if (!existingCase) {
      return res.status(404).json({ message: 'Case not found.' });
    }

    const newEvent = await CalendarEvent.create({
      case_id: caseId,
      title,
      description,
      event_date: eventDate,
      created_by_user_id: createdByUserId,
    });

    res.status(201).json({ message: 'Calendar event created successfully.', event: newEvent });
  } catch (error) {
    console.error('Error creating calendar event:', error);
    next(error);
  }
};

/**
 * Retrieves calendar events for a given date range.
 * @route GET /api/calendar/events
 * @access Authenticated
 */
exports.getCalendarEvents = async (req, res, next) => {
  try {
    const { startDate, endDate, caseId, userId } = req.query;
    let whereClause = {};

    if (startDate && endDate) {
      whereClause.event_date = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }
    if (caseId) {
      whereClause.case_id = parseInt(caseId);
    }
    if (userId) {
      whereClause.created_by_user_id = parseInt(userId);
    }

    // Fetch events and include associated case and claimant details
    const events = await CalendarEvent.findAll({
      where: whereClause,
      include: [
        {
          model: Case,
          as: 'case',
          attributes: ['case_number', 'claim_number', 'injured_party_id'],
          include: [
            {
              model: Claimant,
              as: 'injuredParty',
              attributes: ['name'],
            },
          ],
        },
      ],
      order: [['event_date', 'ASC']],
    });

    // Map events to flatten case and claimant details for frontend
    const mappedEvents = events.map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      eventDate: event.event_date,
      caseId: event.case_id,
      caseNumber: event.case ? event.case.case_number : null,
      claimNumber: event.case ? event.case.claim_number : null,
      claimantName: event.case?.injuredParty?.name || null,
    }));

    res.status(200).json(mappedEvents);
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    next(error);
  }
};
