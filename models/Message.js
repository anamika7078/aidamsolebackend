const mongoose = require('mongoose');
const { Schema, model, models } = mongoose;

const MessageSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name.'],
    },
    email: {
        type: String,
        required: [true, 'Please provide an email.'],
    },
    company: {
        type: String,
    },
    agency: {
        type: String,
    },
    message: {
        type: String,
    },
    phone: {
        type: String,
    },
    teamSize: {
        type: String,
    },
    type: {
        type: String,
        enum: ['contact', 'partner'],
        default: 'contact',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Message = models.Message || model('Message', MessageSchema);

module.exports = Message;
