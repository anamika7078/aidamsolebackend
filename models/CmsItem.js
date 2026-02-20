const mongoose = require('mongoose');

const CmsItemSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        enum: [
            'cms_case_studies',
            'cms_leadership',
            'cms_featured_work',
            'cms_intelligence_briefing',
            'cms_testimonials',
            'cms_settings',
            'cms_careers',
            'cms_apps',
            'cms_environment'
        ]
    },
    title: {
        type: String,
        required: true
    },
    subtitle: String,
    status: {
        type: String,
        default: 'draft'
    },
    content: String,
    meta: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('CmsItem', CmsItemSchema);
