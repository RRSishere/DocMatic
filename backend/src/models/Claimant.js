// DocMatic/backend/src/models/Claimant.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db'); // Adjust path if needed
const User = require('./User'); // Import User model for association

const Claimant = sequelize.define('Claimant', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true, // Mandatory and unique link to a login account
        references: {
            model: User, // References the 'users' table
            key: 'id',
        },
    },
    occupation: {
        type: DataTypes.STRING(100), // As per schema
        allowNull: true,
    },
    injury_description: {
        type: DataTypes.TEXT, // As per schema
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
    tableName: 'claimants', // Matches your SQL table name
    timestamps: false, // Manage timestamps manually
    hooks: {
        beforeUpdate: (claimant) => {
            claimant.updated_at = new Date();
        },
        beforeCreate: (claimant) => {
            claimant.created_at = new Date();
            claimant.updated_at = new Date();
        }
    }
});

module.exports = Claimant;