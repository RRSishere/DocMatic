// DocMatic/backend/src/models/TeamMember.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Team = require('./Team');
const User = require('./User');

const TeamMember = sequelize.define('TeamMember', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    team_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Team, key: 'id' },
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: User, key: 'id' },
    },
    role_in_team: { type: DataTypes.STRING(50), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'team_members',
    timestamps: false,
    hooks: {
        beforeUpdate: (tm) => { tm.updated_at = new Date(); },
        beforeCreate: (tm) => { tm.created_at = new Date(); tm.updated_at = new Date(); }
    },
    indexes: [
        {
            unique: true,
            fields: ['team_id', 'user_id']
        }
    ]
});

module.exports = TeamMember;