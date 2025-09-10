// DocMatic/backend/src/controllers/caseController.js
const Case = require('../models/Case');
const Insurer = require('../models/Insurer');
const Claimant = require('../models/Claimant');
const User = require('../models/User'); // For fetching user details
const Role = require('../models/Role'); // For role names
const CaseUser = require('../models/CaseUser'); // For assigning users to cases
const Arbitrator = require('../models/Arbitrator');
const Award = require('../models/Award');
const { Op } = require('sequelize'); // Sequelize operators

// Helper function to map case data for consistent frontend response
const mapCaseData = (caseItem) => ({
    id: caseItem.id,
    caseNumber: caseItem.case_number,
    claimNumber: caseItem.claim_number,
    insurer: caseItem.insurer ? { id: caseItem.insurer.id, name: caseItem.insurer.name } : null,
    aaaStatus: caseItem.aaa_status,
    examinerStatus: caseItem.examiner_status,
    liability: caseItem.liability,
    amountInDispute: caseItem.amount_in_dispute,
    // FIX: Access claimant's name from the nested userAccount object
    injuredParty: caseItem.injuredParty ? {
        id: caseItem.injuredParty.id,
        // Combine firstname and lastname from the associated User model
        name: `${caseItem.injuredParty.userAccount.firstname} ${caseItem.injuredParty.userAccount.lastname}`
    } : null,
    accidentDate: caseItem.accident_date,
    serviceDate: caseItem.service_date,
    applicantFileNumber: caseItem.applicant_file_number,
    assignedToTeamId: caseItem.assigned_to_team_id,
    arbitrator: caseItem.arbitrator ? { id: caseItem.arbitrator.id, name: caseItem.arbitrator.name } : null,
    typeOfIssue: caseItem.type_of_issue,
    reasonForDispute: caseItem.reason_for_dispute,
    applicantAttorneyName: caseItem.applicant_attorney_name,
    applicantAttorneyAddress: caseItem.applicant_attorney_address,
    applicantAttorneyContact: caseItem.applicant_attorney_contact,
    applicantAttorneyEmail: caseItem.applicant_attorney_email,
    medicalProviderName: caseItem.medical_provider_name,
    medicalProviderAddress: caseItem.medical_provider_address,
    medicalProviderContact: caseItem.medical_provider_contact,
    medicalProviderEmail: caseItem.medical_provider_email,
    createdAt: caseItem.created_at,
    updatedAt: caseItem.updated_at,
    assignedUsers: caseItem.involvedUsers ? caseItem.involvedUsers.map(iu => ({
        id: iu.id,
        firstname: iu.firstname,
        lastname: iu.lastname,
        email: iu.email,
        roleInCase: iu.CaseUser.role_in_case
    })) : []
});

/**
 * Retrieves a list of all cases, with filtering, sorting, pagination, and role-based access.
 * @route GET /api/cases
 * @access Authenticated
 */
exports.getAllCases = async (req, res, next) => {
    try {
        const {
            status,
            caseNumber,
            claimantName,
            insurerName,
            sortBy = 'created_at',
            sortOrder = 'desc',
            page = 1,
            limit = 10
        } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = {};
        let orderClause = [];
       const includeClause = [
  {
    model: Claimant,
    as: 'injuredParty',
    attributes: ['id'], // ✅ only id, no name
    include: [{
      model: User,
      as: 'userAccount',
      attributes: ['firstname', 'lastname'] // ✅ use these for full name
    }]
  },
  {
    model: Claimant,
    as: 'injuredParty',
    attributes: ['id'], // ✅ only id
    include: [{
      model: User,
      as: 'userAccount',
      attributes: ['firstname', 'lastname']
    }]
  },
  {
    model: Insurer,
    as: 'insurer',
    attributes: ['id', 'name'] // ✅ insurer has name column, safe
  },
  {
    model: Arbitrator,
    as: 'arbitrator',
    attributes: ['id'],
    include: [{
      model: User,
      as: 'userAccount',
      attributes: ['firstname', 'lastname']
    }]
  },
  {
    model: Award,
    as: 'awards',
    attributes: ['id', 'award_amount', 'awarded_on']
  }
];

        // Existing filters
        if (status) {
            whereClause.aaa_status = status;
        }
        if (caseNumber) {
            whereClause.case_number = { [Op.like]: `%${caseNumber}%` };
        }
        // FIX: Adjust claimantName filter to target nested userAccount.firstname/lastname
        if (claimantName) {
            whereClause[Op.or] = [
                { '$injuredParty.userAccount.firstname$': { [Op.like]: `%${claimantName}%` } },
                { '$injuredParty.userAccount.lastname$': { [Op.like]: `%${claimantName}%` } }
            ];
        }
        if (insurerName) {
            whereClause['$insurer.name$'] = { [Op.like]: `%${insurerName}%` };
        }

        if (sortBy && sortOrder) {
            orderClause.push([sortBy, sortOrder.toUpperCase()]);
        } else {
            orderClause.push(['created_at', 'DESC']);
        }

        // --- Role-Based Tailoring ---
        const currentUser = req.user;

        if (currentUser.role === 'Claimant') {
            const claimantProfile = await Claimant.findOne({ where: { user_id: currentUser.id } });
            if (claimantProfile) {
                whereClause.injured_party_id = claimantProfile.id;
            } else {
                return res.status(403).json({ message: 'Forbidden: Claimant profile not found for this user.' });
            }
        } else if (currentUser.role === 'Carrier') {
            const insurerProfile = await Insurer.findOne({ where: { user_id: currentUser.id } });
            if (insurerProfile) {
                whereClause.insurer_id = insurerProfile.id;
            } else {
                return res.status(403).json({ message: 'Forbidden: Insurer profile not found for this user.' });
            }
        } else if (['Manager', 'Examiner', 'AAA Assignee'].includes(currentUser.role)) {
            const involvedCases = await CaseUser.findAll({
                where: { user_id: currentUser.id },
                attributes: ['case_id']
            });
            const involvedCaseIds = involvedCases.map(cu => cu.case_id);
            if (involvedCaseIds.length > 0) {
                whereClause.id = { [Op.in]: involvedCaseIds };
            } else {
                return res.status(200).json({ total: 0, page: parseInt(page), limit: parseInt(limit), cases: [] });
            }
        }

        const { count, rows } = await Case.findAndCountAll({
            where: whereClause,
            include: includeClause,
            order: orderClause,
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.status(200).json({
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            cases: rows.map(mapCaseData)
        });

    } catch (error) {
        console.error("Error fetching cases:", error);
        next(error);
    }
};

/**
 * Retrieves details for a specific case.
 * @route GET /api/cases/:id
 * @access Authenticated
 */
exports.getCaseById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const caseItem = await Case.findByPk(id, {
            include: [
                { model: Insurer, as: 'insurer', attributes: ['id', 'name'] },

                // ✅ injuredParty fix: only id, then nested userAccount for names
                {
                    model: Claimant,
                    as: 'injuredParty',
                    attributes: ['id'],
                    include: [{
                        model: User,
                        as: 'userAccount',
                        attributes: ['firstname', 'lastname']
                    }]
                },

                // ✅ insuredParty fix: same logic as injuredParty
                {
                    model: Claimant,
                    as: 'insuredParty',
                    attributes: ['id'],
                    include: [{
                        model: User,
                        as: 'userAccount',
                        attributes: ['firstname', 'lastname']
                    }]
                },

                // ✅ Arbitrator fix: remove .name (Arbitrator has no name column)
                {
                    model: Arbitrator,
                    as: 'arbitrator',
                    attributes: ['id'],
                    include: [{
                        model: User,
                        as: 'userAccount',
                        attributes: ['firstname', 'lastname']
                    }],
                    required: false
                },

                {
                    model: User,
                    as: 'involvedUsers',
                    attributes: ['id', 'firstname', 'lastname', 'email'],
                    through: { attributes: ['role_in_case'] }
                }
            ]
        });

        if (!caseItem) {
            return res.status(404).json({ message: 'Case not found.' });
        }

        const currentUser = req.user;
        if (currentUser.role === 'Claimant') {
            const claimantProfile = await Claimant.findOne({ where: { user_id: currentUser.id } });
            if (!claimantProfile || caseItem.injured_party_id !== claimantProfile.id) {
                return res.status(403).json({ message: 'Forbidden: Not authorized to view this case.' });
            }
        } else if (currentUser.role === 'Carrier') {
            const insurerProfile = await Insurer.findOne({ where: { user_id: currentUser.id } });
            if (!insurerProfile || caseItem.insurer_id !== insurerProfile.id) {
                return res.status(403).json({ message: 'Forbidden: Not authorized to view this case.' });
            }
        } else if (!['Admin', 'Super Admin'].includes(currentUser.role)) {
            const isUserInvolved = caseItem.involvedUsers.some(u => u.id === currentUser.id);
            if (!isUserInvolved) {
                return res.status(403).json({ message: 'Forbidden: Not authorized to view this case.' });
            }
        }AS

        res.status(200).json(mapCaseData(caseItem));

    } catch (error) {
        console.error("Error fetching case by ID:", error);
        next(error);
    }
};



/**
 * Assigns users (employees) to a specific case with a given role.
 * @route POST /api/cases/:id/assign
 * @access Admin, Manager
 */
exports.assignCase = async (req, res, next) => {
    const { id: caseId } = req.params;
    const { assignments } = req.body;
    const assignedByUserId = req.user.id;

    try {
        const caseItem = await Case.findByPk(caseId);
        if (!caseItem) {
            return res.status(404).json({ message: 'Case not found.' });
        }

        const userIds = assignments.map((a) => a.userId);
        const users = await User.findAll({ where: { id: { [Op.in]: userIds } } });
        if (users.length !== userIds.length) {
            return res.status(400).json({ message: 'One or more assigned users not found.' });
        }

        await CaseUser.destroy({ where: { case_id: caseId } });

        const newCaseUsers = assignments.map((a) => ({
            case_id: caseId,
            user_id: a.userId,
            role_in_case: a.roleInCase,
            created_at: new Date(),
            updated_at: new Date()
        }));
        await CaseUser.bulkCreate(newCaseUsers);

        res.status(200).json({ message: 'Case assigned successfully.' });

    } catch (error) {
        console.error("Error assigning case:", error);
        next(error);
    }
};