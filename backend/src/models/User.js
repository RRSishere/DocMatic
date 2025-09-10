
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Role = require('./Role');
const Claimant = require('./Claimant'); 

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    firstname: { type: DataTypes.STRING(255), allowNull: false },
    midname: { type: DataTypes.STRING(255), allowNull: true },
    lastname: { type: DataTypes.STRING(255), allowNull: false },
    phone: { type: DataTypes.STRING(50), allowNull: true },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Role, key: 'id' },
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    two_factor_secret: { type: DataTypes.STRING(255), allowNull: true },
    two_factor_enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, {
    tableName: 'users',
    timestamps: false,
    hooks: {
        beforeUpdate: (user) => { user.updated_at = new Date(); },
        beforeCreate: (user) => { user.created_at = new Date(); user.updated_at = new Date(); }
    }
});

module.exports = User;