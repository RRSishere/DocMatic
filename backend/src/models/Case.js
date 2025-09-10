// DocMatic/backend/src/models/Case.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Insurer = require('./Insurer');
const Claimant = require('./Claimant');
const Team = require('./Team');
const Arbitrator = require('./Arbitrator');

const Case = sequelize.define('Case', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    case_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    claim_number: { type: DataTypes.STRING(100), allowNull: false },
    insurer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Insurer, key: 'id' },
    },
    aaa_status: { type: DataTypes.STRING(50), allowNull: false },
    examiner_status: { type: DataTypes.STRING(50), allowNull: false },
    liability: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    amount_in_dispute: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    injured_party_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Claimant, key: 'id' },
    },
    accident_date: { type: DataTypes.DATEONLY, allowNull: true }, // DATEONLY for just date
    service_date: { type: DataTypes.DATEONLY, allowNull: true }, // DATEONLY for just date
    applicant_file_number: { type: DataTypes.STRING(100), allowNull: true },
    team_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: Team, key: 'id' },
    },
    arbitrator_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: Arbitrator, key: 'id' },
    },
    type_of_issue: { type: DataTypes.STRING(100), allowNull: true },
    reason_for_dispute: { type: DataTypes.TEXT, allowNull: true },
    applicant_attorney_name: { type: DataTypes.STRING(255), allowNull: true },
    applicant_attorney_address: { type: DataTypes.TEXT, allowNull: true },
    applicant_attorney_contact: { type: DataTypes.STRING(50), allowNull: true },
    applicant_attorney_email: { type: DataTypes.STRING(255), allowNull: true },
    medical_provider_name: { type: DataTypes.STRING(255), allowNull: true },
    medical_provider_address: { type: DataTypes.TEXT, allowNull: true },
    medical_provider_contact: { type: DataTypes.STRING(50), allowNull: true },
    medical_provider_email: { type: DataTypes.STRING(255), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'cases',
    timestamps: false,
    hooks: {
        beforeUpdate: (c) => { c.updated_at = new Date(); },
        beforeCreate: (c) => { c.created_at = new Date(); c.updated_at = new Date(); }
    }
});

module.exports = Case;