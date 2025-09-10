// DocMatic/backend/src/models/Employee.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const User = require('./User');

const Employee = sequelize.define('Employee', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    emp_id: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: User, key: 'id' },
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'employees',
    timestamps: false,
    hooks: {
        beforeUpdate: (employee) => { employee.updated_at = new Date(); },
        beforeCreate: (employee) => { employee.created_at = new Date(); employee.updated_at = new Date(); }
    }
});

module.exports = Employee;