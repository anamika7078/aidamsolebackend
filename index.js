require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');
const authRoutes = require('./routes/auth');
const cmsRoutes = require('./routes/cms');
const careerApplyRoutes = require('./routes/careerApply');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

// MongoDB Connection
mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// Middleware
app.use(
    cors({
        origin: ["https://aidamsole.com", "https://www.aidamsole.com", "http://localhost:3000", "http://localhost:3001"],
        credentials: true,
    })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'AIDamsole Backend API is live', documentation: 'API endpoints are under /api' });
});

app.get('/login', (req, res) => {
    res.json({
        message: 'This is the Backend API login endpoint.',
        instruction: 'Please use the frontend login page at https://aidamsole.com/login to access the admin panel.',
        api_endpoint: '/api/auth/login'
    });
});

app.use('/api', contactRoutes);
app.use('/api', adminRoutes);
app.use('/api', authRoutes);
app.use('/api', cmsRoutes);
app.use('/api', careerApplyRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'AIDamsole Backend API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Backend server running on port ${PORT}`);
    console.log(`📍 API endpoint: http://localhost:${PORT}/api/contact`);
});
