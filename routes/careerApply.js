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

module.exports = router;
