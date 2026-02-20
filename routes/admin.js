const express = require('express');
const router = express.Router();
const CmsItem = require('../models/CmsItem');
const Message = require('../models/Message');

const RESOURCE_MAPPING = {
  'case-studies': 'cms_case_studies',
  leadership: 'cms_leadership',
  'featured-work': 'cms_featured_work',
  'intelligence-briefing': 'cms_intelligence_briefing',
  testimonials: 'cms_testimonials',
  settings: 'cms_settings',
  apps: 'cms_apps',
  environment: 'cms_environment',
  careers: 'cms_careers',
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
    const environment = await CmsItem.countDocuments({ category: 'cms_environment' });
    const apps = await CmsItem.countDocuments({ category: 'cms_apps' });
    const leads = await Message.countDocuments();

    res.json({
      success: true,
      data: {
        caseStudies,
        leadership,
        featuredWork,
        briefing,
        testimonials,
        environment,
        apps,
        leads,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to load stats' });
  }
});

router.get('/admin/notifications', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const messages = await Message.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const notifications = messages.map(msg => ({
      id: msg._id.toString(),
      type: msg.type || 'contact',
      title: `New ${msg.type === 'partner' ? 'Partner Application' : 'Lead'} from ${msg.name}`,
      message: msg.message || `${msg.name} (${msg.email}) submitted a ${msg.type || 'contact'} form${msg.company ? ` from ${msg.company}` : ''}`,
      createdAt: msg.createdAt,
      link: '/admin/leads',
    }));

    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to load notifications' });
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

// Admin: Get all leads (must be before dynamic route)
router.get('/admin/leads', async (req, res) => {
  try {
    const leads = await Message.find()
      .sort({ createdAt: -1 })
      .lean();
    
    const formattedLeads = leads.map(lead => ({
      ...lead,
      _id: lead._id.toString(),
    }));

    res.json({ success: true, data: formattedLeads });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch leads' });
  }
});

// Admin: Update lead (must be before dynamic route)
router.put('/admin/leads/:id', async (req, res) => {
  try {
    const { name, email, phone, company, agency, message, teamSize, type, status } = req.body;
    
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (company !== undefined) updateData.company = company;
    if (agency !== undefined) updateData.agency = agency;
    if (message !== undefined) updateData.message = message;
    if (teamSize !== undefined) updateData.teamSize = teamSize;
    if (type !== undefined) updateData.type = type;
    if (status !== undefined) updateData.status = status;

    const updatedLead = await Message.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedLead) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }

    res.json({ success: true, data: { ...updatedLead._doc, _id: updatedLead._id.toString() } });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to update lead' });
  }
});

// Admin: Delete lead (must be before dynamic route)
router.delete('/admin/leads/:id', async (req, res) => {
  try {
    const result = await Message.findByIdAndDelete(req.params.id);
    
    if (!result) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to delete lead' });
  }
});

// IMPORTANT: Dynamic routes must come AFTER all specific routes
// This ensures /admin/stats, /admin/notifications, /admin/recent, /admin/leads are matched first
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
    console.error('POST /admin/:resource error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create record',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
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
    console.error('PUT /admin/:resource/:id error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to update record',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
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
    console.error('DELETE /admin/:resource/:id error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to delete record',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

module.exports = router;

