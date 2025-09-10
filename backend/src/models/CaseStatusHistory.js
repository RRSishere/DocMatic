// DocMatic/backend/src/models/CaseStatusHistory.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Case = require('./Case');
const User = require('./User');

const CaseStatusHistory = sequelize.define('CaseStatusHistory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    case_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Case, key: 'id' },
    },
    status: { type: DataTypes.STRING(50), allowNull: false },
    changed_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: User, key: 'id' },
    },
    changed_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'case_status_history',
    timestamps: false,
    hooks: {
        beforeUpdate: (history) => { history.updated_at = new Date(); },
        beforeCreate: (history) => { history.created_at = new Date(); history.updated_at = new Date(); }
    }
});

module.exports = CaseStatusHistory;