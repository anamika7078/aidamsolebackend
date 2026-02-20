const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'aidamsole_secret_key_123';

// @route   POST /api/auth/signup
// @desc    Register a new user
router.post('/auth/signup', async (req, res) => {
    const { name, email, password, securityKey } = req.body;

    if (!name || !email || !password || !securityKey) {
        return res.status(400).json({ success: false, error: 'Please provide name, email, password and security key' });
    }

    if (securityKey !== 'Damsole@2025') {
        return res.status(400).json({ success: false, error: 'Invalid security key. Account creation prohibited.' });
    }

    try {
        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, error: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({ success: true, message: 'User registered successfully' });
    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({ success: false, error: 'Server error during signup' });
    }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, error: 'Please provide email and password' });
    }

    try {
        // Check for user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, error: 'Invalid credentials' });
        }

        // Validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, error: 'Invalid credentials' });
        }

        // Create JWT
        const payload = {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            JWT_SECRET,
            { expiresIn: '24h' },
            (err, token) => {
                if (err) throw err;
                res.json({
                    success: true,
                    token,
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                });
            }
        );
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, error: 'Server error during login' });
    }
});

// @route   GET /api/auth/users
// @desc    Get all users (admin only)
router.get('/auth/users', async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 })
            .lean();
        
        const formattedUsers = users.map(user => ({
            ...user,
            _id: user._id.toString(),
        }));

        res.json({ success: true, data: formattedUsers });
    } catch (err) {
        console.error('Get users error:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to fetch users' });
    }
});

// @route   PUT /api/auth/users/:id
// @desc    Update user
router.put('/auth/users/:id', async (req, res) => {
    try {
        const { name, email, role } = req.body;
        
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        if (role !== undefined) updateData.role = role;
        updateData.updatedAt = new Date();

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        res.json({ success: true, data: { ...updatedUser._doc, _id: updatedUser._id.toString() } });
    } catch (err) {
        console.error('Update user error:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to update user' });
    }
});

// @route   DELETE /api/auth/users/:id
// @desc    Delete user
router.delete('/auth/users/:id', async (req, res) => {
    try {
        const result = await User.findByIdAndDelete(req.params.id);
        
        if (!result) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        res.json({ success: true });
    } catch (err) {
        console.error('Delete user error:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to delete user' });
    }
});

module.exports = router;
