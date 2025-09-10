// DocMatic/backend/src/models/Award.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Case = require('./Case');

const Award = sequelize.define('Award', {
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
    award_amount: { type: DataTypes.DECIMAL(18, 2), allowNull: false,field: 'award_amount'  },
    awarded_on: { type: DataTypes.DATE, allowNull: false },
    comments: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'awards',
    timestamps: false,
    hooks: {
        beforeUpdate: (award) => { award.updated_at = new Date(); },
        beforeCreate: (award) => { award.created_at = new Date(); award.updated_at = new Date(); }
    }
});

module.exports = Award;