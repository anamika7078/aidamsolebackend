/**
 * Seed demo leadership into MongoDB.
 * Run: node seed-leadership.js
 * After this, admin can edit/delete these from Leadership page.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const CmsItem = require('./models/CmsItem');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

const DEMO_LEADERSHIP = [
  {
    name: 'Nikhil Manzire',
    role: 'Chief Executive Officer',
    img: '/owner2.png',
    linkedin: 'https://linkedin.com/in/nikhilmanzire',
  },
  {
    name: 'Abhishek Manzire',
    role: 'Chief Technology Officer',
    img: '/owner1.png',
    linkedin: 'https://linkedin.com/in/abhimanzire',
  },
  {
    name: 'Stefan Chowrimootoo',
    role: 'Mauritius Strategic Partner',
    img: '/owner3.png',
    linkedin: 'https://linkedin.com/in/stefanchowrimootoo',
  },
  {
    name: 'Anuja Bankhele',
    role: 'Lead Strategist',
    img: '/anuja.png',
    linkedin: 'https://linkedin.com/in/anujabankhele',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await CmsItem.countDocuments({ category: 'cms_leadership' });
    if (existing > 0) {
      console.log(`ℹ️  Found ${existing} leadership members in DB. Skipping seed (run only once or when empty).`);
      console.log('   To re-seed demo items, delete existing leadership from admin first.');
      process.exit(0);
      return;
    }

    for (const leader of DEMO_LEADERSHIP) {
      await CmsItem.create({
        category: 'cms_leadership',
        title: leader.name,
        subtitle: leader.role,
        status: 'published',
        content: '',
        meta: {
          img: leader.img,
          linkedin: leader.linkedin || '',
        },
      });
    }

    console.log(`✅ Seeded ${DEMO_LEADERSHIP.length} demo leadership members. They will show on About page and you can edit/delete from admin.`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
