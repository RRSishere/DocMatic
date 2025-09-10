// DocMatic/backend/src/models/Arbitrator.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const User = require('./User');

const Arbitrator = sequelize.define('Arbitrator', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: { type: DataTypes.STRING(255), allowNull: false },
    // phone_number: { type: DataTypes.STRING(20), allowNull: true }, // REMOVED
    // email_address: { type: DataTypes.STRING(255), allowNull: true }, // REMOVED
    license_no: { type: DataTypes.STRING(100), allowNull: true },
    user_id: { // Links this arbitrator to a single user (representative)
        type: DataTypes.INTEGER,
        allowNull: true,
        unique: true,
        references: { model: User, key: 'id' },
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'arbitrators',
    timestamps: false,
    hooks: {
        beforeUpdate: (arbitrator) => { arbitrator.updated_at = new Date(); },
        beforeCreate: (arbitrator) => { arbitrator.created_at = new Date(); arbitrator.updated_at = new Date(); }
    }
});

module.exports = Arbitrator;