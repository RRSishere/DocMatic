// DocMatic/backend/src/config/db.js
require('dotenv').config({ path: '../../.env' }); 
const { Sequelize } = require('sequelize');
// This line loads your .env file

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql', 
    }
);

module.exports = sequelize;