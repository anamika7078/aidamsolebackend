const mongoose = require('mongoose');

const CareerApplicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  role: { type: String, required: true },
  experience: { type: String, required: true },
  skills: { type: String, required: true },
  cvUrl: { type: String, required: true },
  coverLetter: String,
  status: { type: String, default: 'pending', enum: ['pending', 'reviewed', 'shortlisted', 'rejected'] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('CareerApplication', CareerApplicationSchema);
