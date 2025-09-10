// DocMatic/backend/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const sequelize = require('../Config/db'); // Your database connection
const initAssociations = require('./models/init-associations');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const reportRoutes = require('./routes/reportRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const caseRoutes = require('./routes/caseRoutes');


require('dotenv').config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic Route for testing
app.get('/', (req, res) => {
    res.send('Welcome to the DocMatic API!');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/calendar', calendarRoutes); 
app.use('/api/cases', caseRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || 'An unexpected error occurred.',
        error: process.env.NODE_ENV === 'production' ? {} : err.message,
    });
});

// Database Connection and Server Start Logic
async function startApplication() {
    try {
        // 1. Import all required models
        // These lines ensure Sequelize knows about your models and initializes them
        require('./models/User');
        require('./models/Role');
        require('./models/Auth');
        require('./models/Employee'); // NEW
        require('./models/Team'); // NEW
        require('./models/Insurer'); // NEW
        require('./models/Claimant'); // NEW
        require('./models/Arbitrator'); // NEW
        require('./models/Case'); // NEW
        require('./models/Document'); // NEW
        require('./models/DP'); // NEW
        require('./models/Award'); // NEW
        require('./models/Note'); // NEW
        require('./models/CaseStatusHistory'); // NEW
        require('./models/Notification'); // NEW
        require('./models/Log'); // NEW
        require('./models/CalendarEvent'); // NEW
        require('./models/CaseUser'); // NEW (Junction)
        require('./models/TeamMember'); // NEW (Junction)
        require('./models/DPDocument'); // NEW (Junction)
        require('./models/DPClaimantVerification'); // NEW (Junction)

        // 2. Initialize associations between models
        initAssociations();

        // 3. Test the database connection
        await sequelize.authenticate();
        console.log('Database connection has been established successfully.');

        // 4. Synchronize all models with the database
        // Use { force: true } only in development to drop and re-create tables
        // In production, use migrations (Sequelize CLI)
        await sequelize.sync({ force: false }); // Set to true to drop existing tables for testing
        console.log('All models were synchronized successfully.');

        // 5. Start the Express server
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start application:', error);
        process.exit(1);
    }
}

startApplication();

module.exports = app;