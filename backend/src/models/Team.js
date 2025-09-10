// DocMatic/backend/src/models/Team.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Employee = require('./Employee'); // Teams are owned by Employees

const Team = sequelize.define('Team', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    owner_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Employee, key: 'id' },
    },
    members_count: { type: DataTypes.INTEGER, defaultValue: 0 }, // Typically derived
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'teams',
    timestamps: false,
    hooks: {
        beforeUpdate: (team) => { team.updated_at = new Date(); },
        beforeCreate: (team) => { team.created_at = new Date(); team.updated_at = new Date(); }
    }
});

module.exports = Team;