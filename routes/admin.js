const express = require('express');
const router = express.Router();
const CmsItem = require('../models/CmsItem');

const RESOURCE_MAPPING = {
  'case-studies': 'cms_case_studies',
  leadership: 'cms_leadership',
  'featured-work': 'cms_featured_work',
  'intelligence-briefing': 'cms_intelligence_briefing',
  testimonials: 'cms_testimonials',
  settings: 'cms_settings',
};

function getCategoryFromResource(resource) {
  return RESOURCE_MAPPING[resource] || null;
}

router.get('/admin/stats', async (req, res) => {
  try {
    const caseStudies = await CmsItem.countDocuments({ category: 'cms_case_studies' });
    const leadership = await CmsItem.countDocuments({ category: 'cms_leadership' });
    const featuredWork = await CmsItem.countDocuments({ category: 'cms_featured_work' });
    const briefing = await CmsItem.countDocuments({ category: 'cms_intelligence_briefing' });
    const testimonials = await CmsItem.countDocuments({ category: 'cms_testimonials' });

    res.json({
      success: true,
      data: {
        caseStudies,
        leadership,
        featuredWork,
        briefing,
        testimonials,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to load stats' });
  }
});

router.get('/admin/recent', async (req, res) => {
  try {
    const items = await CmsItem.find()
      .select('title status updatedAt category')
      .sort({ updatedAt: -1 })
      .limit(20);

    // Format category for UI if needed
    const formattedItems = items.map(item => ({
      ...item._doc,
      id: item._id,
      category: item.category.replace('cms_', '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    }));

    res.json({ success: true, data: formattedItems });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to load recent content' });
  }
});

router.get('/admin/:resource', async (req, res) => {
  try {
    const category = getCategoryFromResource(req.params.resource);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const items = await CmsItem.find({ category }).sort({ updatedAt: -1 });
    const formattedItems = items.map(item => ({ ...item._doc, id: item._id }));
    res.json({ success: true, data: formattedItems });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch resource' });
  }
});

router.post('/admin/:resource', async (req, res) => {
  try {
    const category = getCategoryFromResource(req.params.resource);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const { title, subtitle, status, content, meta } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }

    const newItem = new CmsItem({
      category,
      title,
      subtitle,
      status: status || 'draft',
      content,
      meta: meta || {}
    });

    await newItem.save();

    res.status(201).json({ success: true, data: { ...newItem._doc, id: newItem._id } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to create record' });
  }
});

router.put('/admin/:resource/:id', async (req, res) => {
  try {
    const category = getCategoryFromResource(req.params.resource);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const { title, subtitle, status, content, meta } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }

    const updatedItem = await CmsItem.findOneAndUpdate(
      { _id: req.params.id, category },
      { title, subtitle, status, content, meta: meta || {} },
      { new: true }
    );

    if (!updatedItem) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    res.json({ success: true, data: { ...updatedItem._doc, id: updatedItem._id } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to update record' });
  }
});

router.delete('/admin/:resource/:id', async (req, res) => {
  try {
    const category = getCategoryFromResource(req.params.resource);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const result = await CmsItem.findOneAndDelete({ _id: req.params.id, category });
    if (!result) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to delete record' });
  }
});

module.exports = router;

