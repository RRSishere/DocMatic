// DocMatic/backend/src/models/CalendarEvent.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Case = require('./Case');
const User = require('./User');

const CalendarEvent = sequelize.define('CalendarEvent', {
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
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    event_date: { type: DataTypes.DATE, allowNull: false },
    created_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: User, key: 'id' },
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'calendar_events',
    timestamps: false,
    hooks: {
        beforeUpdate: (event) => { event.updated_at = new Date(); },
        beforeCreate: (event) => { event.created_at = new Date(); event.updated_at = new Date(); }
    }
});

module.exports = CalendarEvent;