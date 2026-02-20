const express = require('express');
const router = express.Router();
const CareerApplication = require('../models/CareerApplication');

router.post('/career-apply', async (req, res) => {
  try {
    const { name, email, phone, role, experience, skills, cvUrl, coverLetter } = req.body;
    if (!name || !email || !phone || !role || !experience || !skills || !cvUrl) {
      return res.status(400).json({ success: false, error: 'Name, email, phone, role, experience, skills and CV link are required' });
    }
    const app = new CareerApplication({ name, email, phone, role, experience, skills, cvUrl, coverLetter });
    await app.save();
    res.status(201).json({ success: true, data: app });
  } catch (err) {
    console.error('Career apply error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin: Get all career applications
router.get('/admin/career-applications', async (req, res) => {
  try {
    const applications = await CareerApplication.find()
      .sort({ createdAt: -1 })
      .lean();
    
    const formattedApps = applications.map(app => ({
      ...app,
      _id: app._id.toString(),
    }));

    res.json({ success: true, data: formattedApps });
  } catch (error) {
    console.error('Get career applications error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch career applications' });
  }
});

module.exports = router;
