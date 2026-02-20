/**
 * Seed demo CRM apps into MongoDB.
 * Run: node seed-apps.js
 * After this, admin can edit/delete these from Apps page.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const CmsItem = require('./models/CmsItem');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

const DEMO_APPS = [
  {
    title: 'Sales CRM',
    content: 'Streamline your sales pipeline with AI-powered insights and automated follow-ups.',
    img: 'https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=2070&auto=format&fit=crop',
    link: 'https://example.com/sales-crm',
  },
  {
    title: 'Project Tracker',
    content: 'Manage tasks, deadlines, and team collaboration in one place.',
    img: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=2070&auto=format&fit=crop',
    link: 'https://example.com/project-tracker',
  },
  {
    title: 'Customer Portal',
    content: 'Self-service portal for customers to track orders and support tickets.',
    img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=2070&auto=format&fit=crop',
    link: 'https://example.com/customer-portal',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await CmsItem.countDocuments({ category: 'cms_apps' });
    if (existing > 0) {
      console.log(`ℹ️  Found ${existing} apps in DB. Skipping seed (run only once or when empty).`);
      console.log('   To re-seed demo items, delete existing apps from admin first.');
      process.exit(0);
      return;
    }

    for (const item of DEMO_APPS) {
      await CmsItem.create({
        category: 'cms_apps',
        title: item.title,
        subtitle: '',
        status: 'published',
        content: item.content,
        meta: {
          img: item.img,
          link: item.link,
        },
      });
    }

    console.log(`✅ Seeded ${DEMO_APPS.length} demo apps. They will show on Services page and you can edit/delete from admin Apps.`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
