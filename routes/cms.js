const express = require('express');
const router = express.Router();
const CmsItem = require('../models/CmsItem');

// Public: Get published case studies for frontend
router.get('/case-studies', async (req, res) => {
  try {
    const items = await CmsItem.find({ category: 'cms_case_studies', status: 'published' })
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    console.error('Case studies fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Public: Get published leadership for frontend (About page)
router.get('/leadership', async (req, res) => {
  try {
    const items = await CmsItem.find({ category: 'cms_leadership', status: 'published' })
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    console.error('Leadership fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Public: Get published environment items for frontend (About page)
router.get('/environment', async (req, res) => {
  try {
    const items = await CmsItem.find({ category: 'cms_environment', status: 'published' })
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    console.error('Environment fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Public: Get published apps (CRM apps with image, heading, para, live link) for frontend
router.get('/apps', async (req, res) => {
  try {
    const items = await CmsItem.find({ category: 'cms_apps', status: 'published' })
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    console.error('Apps fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Public: Get published careers (Open Roles) for frontend
router.get('/careers', async (req, res) => {
  try {
    const items = await CmsItem.find({ category: 'cms_careers', status: 'published' })
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    console.error('Careers fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Public: Get published featured work (Latest Work) for frontend
router.get('/featured-work', async (req, res) => {
  try {
    const items = await CmsItem.find({ category: 'cms_featured_work', status: 'published' })
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    console.error('Featured work fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
