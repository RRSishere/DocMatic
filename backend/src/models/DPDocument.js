// DocMatic/backend/src/models/DPDocument.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../Config/db');
const DP = require('./DP');
const Document = require('./Document');

const DPDocument = sequelize.define('DPDocument', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    dp_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: DP, key: 'id' },
    },
    document_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Document, key: 'id' },
    },
    exhibit_letter: { type: DataTypes.STRING(10), allowNull: true },
    order: { type: DataTypes.INTEGER, allowNull: true }, // 'order' is a reserved keyword, use quotes in SQL
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'dp_documents',
    timestamps: false,
    hooks: {
        beforeUpdate: (dpd) => { dpd.updated_at = new Date(); },
        beforeCreate: (dpd) => { dpd.created_at = new Date(); dpd.updated_at = new Date(); }
    },
    indexes: [
        {
            unique: true,
            fields: ['dp_id', 'document_id']
        }
    ]
});

module.exports = DPDocument;