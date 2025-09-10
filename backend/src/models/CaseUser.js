// DocMatic/backend/src/models/CaseUser.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Case = require('./Case');
const User = require('./User');

const CaseUser = sequelize.define('CaseUser', {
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
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: User, key: 'id' },
    },
    role_in_case: { type: DataTypes.STRING(50), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'case_users',
    timestamps: false,
    hooks: {
        beforeUpdate: (cu) => { cu.updated_at = new Date(); },
        beforeCreate: (cu) => { cu.created_at = new Date(); cu.updated_at = new Date(); }
    },
    indexes: [
        {
            unique: true,
            fields: ['case_id', 'user_id', 'role_in_case']
        }
    ]
});

module.exports = CaseUser;