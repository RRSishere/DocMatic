// DocMatic/backend/src/models/Auth.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const User = require('./User');

const Auth = sequelize.define('Auth', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: User, key: 'id' },
    },
    // refresh_token: { type: DataTypes.STRING(512), allowNull: false }, // REMOVED
    last_login: { type: DataTypes.DATE, allowNull: true },
}, {
    tableName: 'auth',
    timestamps: false,
});

module.exports = Auth;