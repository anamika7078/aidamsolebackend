/**
 * Seed demo "Latest Work" / Featured Work items into MongoDB.
 * Run: node seed-featured-work.js
 * After this, admin can edit/delete these from Latest Work page.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const CmsItem = require('./models/CmsItem');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

const DEMO_FEATURED_WORK = [
  {
    title: "FinanceFlow Dashboard",
    meta: {
      type: "FinTech",
      desc: "Redesigned a legacy financial platform using React and Node.js.",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB1QM90B_gZHbrdCYg0H14hi1VHezNWpRNC75xq1QJ4zKgqueg4O7UJTEyzyDhvLYOAyeff3GyG4TiLE93DeSNL-h_D-qAKIkbAh6Bz4nGae4G2SQR2cMn2UNlOPFV1EQTqd0G4si4RCwODn3ntM7eWBe5TRZA5mAjPlWmg1LXLBA3lk0F1jLinE8XMTvH9_qUYc6pWh6NglELJ09DuFM_UHW9c6yMixOC5nuUYRc5OWeWUKn7BCkU0J5pCGL1NN86xv-yGj4XW-4o",
      stats: [{ v: "+300%", l: "Speed" }, { v: "-45%", l: "Churn" }],
    },
  },
  {
    title: "LuxModa Global Store",
    meta: {
      type: "E-Commerce",
      desc: "Headless Shopify build with Next.js frontend.",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuD1PkDB-PiQO5gQbBBYb4kNQThDMlHq7O5SYaG0xRW-Mw0w7OO-hhJOvwQm25xgafVxvWiJBKy1B4KNcE78cX3kO2M3R3aS1weQJK0qasmA3FjgnhdZ2PwEYIy9dqPGZ3RDuEMKj-hcOOOMdd5xFAtR4kiZV-Wf3y1MShZDzptFm6xabYjlurv8b_H29YnPrmJrx-ucHIVrDw_Btn1vdTKsHdwZ7ExjSy6qUDrDgCLDIlqcg4kS_-zauqLVRM7AYKl79RicGhE5yp0",
      stats: [{ v: "2.5s", l: "Load Time" }, { v: "+120%", l: "Sales" }],
    },
  },
  {
    title: "MediConnect App",
    meta: {
      type: "HealthTech",
      desc: "HIPAA-compliant patient portal with AI diagnostics.",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB_ygOEeseNXG2IvNl72-jfT0rTeGxvIAYeLI_3eytAh4_Xzxgh8saLXxlCuue46bIFr2ErBBP5W_Uwc6kFrQeCTEEH9GVMdd1d7RT_Lsj9qv55UnimvG3QBsbWvUPF6BRVr5FbPfI7VfB1Hfl8zfW4WFSJiGXEGlqPVvnBTgD79ygUWRbEw8Qj6c6iZi59C89o1pqXGrFdYE0Ow_9ispb4T32ejVc9rZxdAJRWJpZWIeTJ3PcZPV6lr1_59ODKvOTtl-nb12VJcmo",
      stats: [{ v: "10k+", l: "Users" }, { v: "99.9%", l: "Uptime" }],
    },
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  const existing = await CmsItem.countDocuments({ category: 'cms_featured_work' });
  if (existing > 0) {
    console.log('Featured work already has', existing, 'items. Skipping seed.');
    process.exit(0);
    return;
  }
  for (const item of DEMO_FEATURED_WORK) {
    await CmsItem.create({
      category: 'cms_featured_work',
      title: item.title,
      status: 'published',
      meta: item.meta || {},
    });
  }
  console.log('Seeded', DEMO_FEATURED_WORK.length, 'demo featured work items. They will show on Services page and you can edit/delete from admin Latest Work.');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
