// DocMatic/backend/src/models/DPClaimantVerification.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const DP = require('./DP');
const User = require('./User'); // Claimant's login is a User

const DPClaimantVerification = sequelize.define('DPClaimantVerification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    dp_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true, // One verification record per DP
        references: { model: DP, key: 'id' },
    },
    claimant_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: User, key: 'id' },
    },
    verification_status: { type: DataTypes.STRING(50), allowNull: false },
    feedback_comments: { type: DataTypes.TEXT, allowNull: true },
    verified_at: { type: DataTypes.DATE, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'dp_claimant_verification',
    timestamps: false,
    hooks: {
        beforeUpdate: (dpcv) => { dpcv.updated_at = new Date(); },
        beforeCreate: (dpcv) => { dpcv.created_at = new Date(); dpcv.updated_at = new Date(); }
    }
});

module.exports = DPClaimantVerification;