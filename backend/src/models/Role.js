
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');

const Role = sequelize.define('Role', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
}, {
    tableName: 'roles',
    timestamps: false,
    hooks: {
        beforeUpdate: (role) => { role.updated_at = new Date(); },
        beforeCreate: (role) => { role.created_at = new Date(); role.updated_at = new Date(); }
    }
});

module.exports = Role;