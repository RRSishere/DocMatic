// DocMatic/backend/src/models/DP.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const User = require('./User');
const Case = require('./Case');

const DP = sequelize.define('DP', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    created_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: User, key: 'id' },
    },
    case_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Case, key: 'id' },
    },
    image_url: { type: DataTypes.STRING(512), allowNull: true },
    status: { type: DataTypes.STRING(50), allowNull: false },
    re_text: { type: DataTypes.STRING(255), allowNull: true },
    policy_no: { type: DataTypes.STRING(100), allowNull: true },
    legal_file_no: { type: DataTypes.STRING(100), allowNull: true },
    comments: { type: DataTypes.TEXT, allowNull: true },
    uploaded_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'dp',
    timestamps: false,
    hooks: {
        beforeUpdate: (dp) => { dp.updated_at = new Date(); },
        beforeCreate: (dp) => { dp.created_at = new Date(); dp.updated_at = new Date(); }
    }
});

module.exports = DP;