const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

const createSuperAdmin = async () => {
    try {
        const email = 'superadmin@gmail.com';
        const password = 'superadmin@123';
        const hashedPassword = await bcrypt.hash(password, 10);

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log('Superadmin already exists. Updating...');
            existingUser.password = hashedPassword;
            existingUser.role = 'superadmin';
            existingUser.name = 'Super Admin';
            await existingUser.save();
            console.log('Superadmin updated successfully.');
        } else {
            const newUser = new User({
                name: 'Super Admin',
                email: email,
                password: hashedPassword,
                role: 'superadmin'
            });
            await newUser.save();
            console.log('Superadmin created successfully.');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error creating superadmin:', error);
        process.exit(1);
    }
};

createSuperAdmin();
