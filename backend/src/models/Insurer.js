// DocMatic/backend/src/models/Insurer.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const User = require('./User');

const Insurer = sequelize.define('Insurer', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    company_id: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    tax_id: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: true },
    type_of_service: { type: DataTypes.STRING(100), allowNull: true },
    phone_number: { type: DataTypes.STRING(20), allowNull: true },
    email_address: { type: DataTypes.STRING(255), allowNull: true },
    user_id: { // Links this insurer to a single user (representative)
        type: DataTypes.INTEGER,
        allowNull: true,
        unique: true,
        references: { model: User, key: 'id' },
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'insurers',
    timestamps: false,
    hooks: {
        beforeUpdate: (insurer) => { insurer.updated_at = new Date(); },
        beforeCreate: (insurer) => { insurer.created_at = new Date(); insurer.updated_at = new Date(); }
    }
});

module.exports = Insurer;