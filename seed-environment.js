/**
 * Seed demo environment items into MongoDB.
 * Run: node seed-environment.js
 * After this, admin can edit/delete these from Our Environment page.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const CmsItem = require('./models/CmsItem');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

const DEMO_ENVIRONMENT = [
  {
    title: 'Global HQ - Mumbai',
    subtitle: 'Center of Innovation',
    img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop',
    span: '2x2',
  },
  {
    title: 'Dedicated Data Infrastructure',
    subtitle: '',
    img: 'https://cdn.techinasia.com/wp-content/uploads/2017/06/23827490171_fb0198e989_k-750x500.jpg',
    span: '2x1',
  },
  {
    title: 'Collaboration',
    subtitle: '',
    img: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2070&auto=format&fit=crop',
    span: '1x1',
  },
  {
    title: 'Innovation Hub',
    subtitle: '',
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop',
    span: '1x1',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await CmsItem.countDocuments({ category: 'cms_environment' });
    if (existing > 0) {
      console.log(`ℹ️  Found ${existing} environment items in DB. Skipping seed (run only once or when empty).`);
      console.log('   To re-seed demo items, delete existing environment items from admin first.');
      process.exit(0);
      return;
    }

    for (const item of DEMO_ENVIRONMENT) {
      await CmsItem.create({
        category: 'cms_environment',
        title: item.title,
        subtitle: item.subtitle || '',
        status: 'published',
        content: '',
        meta: {
          img: item.img,
          span: item.span || '1x1',
        },
      });
    }

    console.log(`✅ Seeded ${DEMO_ENVIRONMENT.length} demo environment items. They will show on About page and you can edit/delete from admin.`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
