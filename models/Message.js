const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    company: String,
    agency: String,
    message: String,
    phone: String,
    teamSize: String,
    type: {
        type: String,
        default: 'contact'
    },
    status: {
        type: String,
        default: 'pending',
        enum: ['pending', 'contacted', 'qualified', 'converted', 'rejected']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Message', MessageSchema);
