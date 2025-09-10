// DocMatic/backend/src/models/Log.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const User = require('./User');

const Log = sequelize.define('Log', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    user_id: { // Can be null if system action without direct user
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: User, key: 'id' },
    },
    action: { type: DataTypes.STRING(255), allowNull: false },
    entity_type: { type: DataTypes.STRING(50), allowNull: false },
    entity_id: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'logs',
    timestamps: false,
    hooks: {
        beforeUpdate: (log) => { log.updated_at = new Date(); },
        beforeCreate: (log) => { log.created_at = new Date(); log.updated_at = new Date(); }
    }
});

module.exports = Log;