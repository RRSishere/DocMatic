// DocMatic/backend/src/models/Document.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const Case = require('./Case');
const User = require('./User');

const Document = sequelize.define('Document', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    case_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Case, key: 'id' },
    },
    uploaded_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: true, // Can be null if only requested
        references: { model: User, key: 'id' },
    },
    file_name: { type: DataTypes.STRING(255), allowNull: true }, // Can be null if only requested
    file_path: { type: DataTypes.STRING(512), allowNull: true }, // Can be null if only requested
    doc_type: { type: DataTypes.STRING(100), allowNull: false },
    status: { type: DataTypes.STRING(50), allowNull: true },
    content: { type: DataTypes.TEXT, allowNull: true }, // For full-text search, can be null if only requested
    uploaded_at: { type: DataTypes.DATE, allowNull: true }, // Can be null if only requested

    // Fields for tracking document requests
    requested_date: { type: DataTypes.DATE, allowNull: true },
    due_date: { type: DataTypes.DATEONLY, allowNull: true }, // DATEONLY for just date
    request_status: { type: DataTypes.STRING(50), allowNull: true },
    requested_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: User, key: 'id' },
    },
    assigned_to_user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: User, key: 'id' },
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'documents',
    timestamps: false,
    hooks: {
        beforeUpdate: (doc) => { doc.updated_at = new Date(); },
        beforeCreate: (doc) => { doc.created_at = new Date(); doc.updated_at = new Date(); }
    }
});

module.exports = Document;