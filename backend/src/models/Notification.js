// DocMatic/backend/src/models/Notification.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const User = require('./User');

const Notification = sequelize.define('Notification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: User, key: 'id' },
    },
    message: { type: DataTypes.TEXT, allowNull: false },
    is_read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'notifications',
    timestamps: false,
    hooks: {
        beforeUpdate: (notification) => { notification.updated_at = new Date(); },
        beforeCreate: (notification) => { notification.created_at = new Date(); notification.updated_at = new Date(); }
    }
});

module.exports = Notification;