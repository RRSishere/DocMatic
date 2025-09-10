// DocMatic/backend/src/controllers/reportController.js
const Case = require('../models/Case');
const Document = require('../models/Document');
const DP = require('../models/DP');
const CalendarEvent = require('../models/CalendarEvent');
const { Op } = require('sequelize'); // Sequelize operators for queries

// Helper function to calculate percentage change
const calculatePercentageChange = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0; // If previous was 0, any current > 0 is 100% increase
    return parseFloat(((current - previous) / previous) * 100).toFixed(1); // Return as string with 1 decimal
};

/**
 * Retrieves case summary KPIs (Filing, Conciliation, Arbitration, Closed counts and percentage change).
 * @route GET /api/reports/case-summary-kpis
 * @access Admin, Super Admin, Manager, Examiner
 */
exports.getCaseSummaryKpis = async (req, res, next) => {
    try {
        const period = req.query.period || 'month'; // 'month', 'quarter', 'year'
        const now = new Date();
        let currentPeriodStart, previousPeriodStart;

        // Determine date ranges for current and previous periods
        if (period === 'month') {
            currentPeriodStart = new Date(now.getFullYear(), now.getMonth(), 1);
            previousPeriodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        } else if (period === 'quarter') {
            const currentQuarter = Math.floor(now.getMonth() / 3);
            currentPeriodStart = new Date(now.getFullYear(), currentQuarter * 3, 1);
            previousPeriodStart = new Date(now.getFullYear(), (currentQuarter - 1) * 3, 1);
        } else if (period === 'year') {
            currentPeriodStart = new Date(now.getFullYear(), 0, 1);
            previousPeriodStart = new Date(now.getFullYear() - 1, 0, 1);
        } else {
            return res.status(400).json({ message: 'Invalid period specified.' });
        }

        const currentPeriodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0); // End of current month/quarter/year
        const previousPeriodEnd = new Date(currentPeriodStart.getFullYear(), currentPeriodStart.getMonth(), 0); // End of previous period

        // Common where clauses for filtering by creation date
        const currentWhereCreatedAt = { created_at: { [Op.gte]: currentPeriodStart } };
        const previousWhereCreatedAt = { created_at: { [Op.gte]: previousPeriodStart, [Op.lt]: currentPeriodStart } };

        // Fetch current period counts
        const totalCases = await Case.count();
        const filingCount = await Case.count({ where: { ...currentWhereCreatedAt, aaa_status: 'Filed' } });
        const conciliationCount = await Case.count({ where: { ...currentWhereCreatedAt, aaa_status: 'Conciliation' } });
        const arbitrationCount = await Case.count({ where: { ...currentWhereCreatedAt, aaa_status: 'Arbitration' } });
        const masterArbitrationCount = await Case.count({ where: { ...currentWhereCreatedAt, aaa_status: 'Master Arbitration' } });
        // For 'Closed', it's often based on the date it was closed, not created.
        // Assuming 'Closed' status is updated in 'updated_at' or 'changed_at' in case_status_history
        const closedCount = await Case.count({ where: { aaa_status: 'Closed', updated_at: { [Op.gte]: currentPeriodStart } } });

        // Fetch previous period counts for comparison
        const previousFilingCount = await Case.count({ where: { ...previousWhereCreatedAt, aaa_status: 'Filed' } });
        const previousConciliationCount = await Case.count({ where: { ...previousWhereCreatedAt, aaa_status: 'Conciliation' } });
        const previousArbitrationCount = await Case.count({ where: { ...previousWhereCreatedAt, aaa_status: 'Arbitration' } });
        const previousMasterArbitrationCount = await Case.count({ where: { ...previousWhereCreatedAt, aaa_status: 'Master Arbitration' } });
        const previousClosedCount = await Case.count({ where: { aaa_status: 'Closed', updated_at: { [Op.gte]: previousPeriodStart, [Op.lt]: currentPeriodStart } } });

        res.status(200).json({
            totalCases: totalCases,
            filing: {
                count: filingCount,
                percentageChange: calculatePercentageChange(filingCount, previousFilingCount)
            },
            conciliation: {
                count: conciliationCount,
                percentageChange: calculatePercentageChange(conciliationCount, previousConciliationCount)
            },
            arbitration: {
                count: arbitrationCount,
                percentageChange: calculatePercentageChange(arbitrationCount, previousArbitrationCount)
            },
            masterArbitration: {
                count: masterArbitrationCount,
                percentageChange: calculatePercentageChange(masterArbitrationCount, previousMasterArbitrationCount)
            },
            closed: {
                count: closedCount,
                percentageChange: calculatePercentageChange(closedCount, previousClosedCount)
            }
        });

    } catch (error) {
        console.error("Error fetching case summary KPIs:", error);
        next(error);
    }
};

/**
 * Retrieves due summary KPIs (Carrier Response, Hearings) and Defense Summary KPIs (DP in Review, DP Uploaded).
 * @route GET /api/reports/due-summary-kpis
 * @access Admin, Super Admin, Manager, Examiner
 */
exports.getDueSummaryKpis = async (req, res, next) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Start of today for date comparisons

        // Carrier Response Due: Documents requested but not received, due today or overdue
        const carrierResponseDueCount = await Document.count({
            where: {
                request_status: 'Requested',
                due_date: { [Op.lte]: today } // Due date is today or in the past
            }
        });

        // Hearings Upcoming: Calendar events with title 'Arbitration Hearing' in the future
        const hearingsUpcomingCount = await CalendarEvent.count({
            where: {
                title: { [Op.like]: '%Hearing%' }, // Flexible search for 'Hearing' in title
                event_date: { [Op.gte]: today } // Event date is today or in the future
            }
        });

        // DP in Review: Defense Packages with status 'Ready for Claimant Review' or 'Claimant Reviewed - Not Satisfied'
        const dpInReviewCount = await DP.count({
            where: {
                status: { [Op.in]: ['Ready for Claimant Review', 'Claimant Reviewed - Not Satisfied'] }
            }
        });

        // DP Uploaded: Total Defense Packages created
        const dpUploadedCount = await DP.count();

        res.status(200).json({
            carrierResponseDue: carrierResponseDueCount,
            hearingsUpcoming: hearingsUpcomingCount,
            dpInReview: dpInReviewCount,
            dpUploaded: dpUploadedCount
        });

    } catch (error) {
        console.error("Error fetching due/defense summary KPIs:", error);
        next(error);
    }
};