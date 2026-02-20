/**
 * Seed demo career roles into MongoDB.
 * Run: node seed-careers.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const CmsItem = require('./models/CmsItem');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

const DEMO_CAREERS = [
  {
    title: 'Senior AI Engineer',
    subtitle: 'Pune / Hybrid',
    content: "We're looking for an AI Engineer to build scalable infrastructure for our next-gen neural models. You'll work closely with researchers and platform engineers to deploy state-of-the-art solutions.",
    meta: { type: 'Full-time', requirements: ['5+ years with Python & PyTorch', 'Experience with LLM fine-tuning', 'Strong background in distributed systems'] },
  },
  {
    title: 'Full Stack Developer',
    subtitle: 'Hybrid (Pune/Remote)',
    content: "Join our core platform team to build beautiful, high-performance web applications using React, Next.js, and Node.js. You'll be responsible for creating seamless user experiences across our entire product suite.",
    meta: { type: 'Full-time', requirements: ['Expertise in TypeScript & React', 'Experience with Node.js and Postgres', 'Familiarity with Cloud Native patterns'] },
  },
  {
    title: 'Cloud Solutions Architect',
    subtitle: 'Pune / Hybrid',
    content: "We're looking for an architect to design and manage our high-performance cloud infrastructure. You'll lead our DevOps strategies and ensure zero-downtime deployments for global clients.",
    meta: { type: 'Full-time', requirements: ['Expertise in AWS/GCP and Kubernetes', 'Strong background in CI/CD and Terraform', 'Experience with distributed systems and security'] },
  },
  {
    title: 'Product Designer',
    subtitle: 'Mumbai / Remote',
    content: "Shape the future of our products. We need a designer who can translate complex AI capabilities into intuitive, human-centered experiences that delight users.",
    meta: { type: 'Full-time', requirements: ['4+ years in product/UX design', 'Proficiency in Figma and design systems', 'Portfolio demonstrating AI/ML product work'] },
  },
  {
    title: 'DevOps Engineer',
    subtitle: 'Pune / Hybrid',
    content: "Own our CI/CD pipelines and cloud infrastructure. You'll ensure our systems scale reliably and our developers ship fast with confidence.",
    meta: { type: 'Full-time', requirements: ['Experience with Kubernetes and Terraform', 'Strong scripting (Bash, Python)', 'Knowledge of monitoring (Prometheus, Grafana)'] },
  },
  {
    title: 'Data Science Intern',
    subtitle: 'Remote',
    content: "Learn from the best. Our 6-month internship gives you hands-on experience with real ML projects, mentorship from senior engineers, and a path to full-time.",
    meta: { type: 'Internship', requirements: ['Pursuing or completed degree in CS/Stats/Math', 'Basic Python and SQL', 'Eagerness to learn'] },
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const force = process.argv.includes('--force');
    const existing = await CmsItem.countDocuments({ category: 'cms_careers' });

    if (existing > 0 && !force) {
      console.log(`ℹ️  Found ${existing} career roles in DB. Use --force to clear and re-seed.`);
      process.exit(0);
      return;
    }

    if (force && existing > 0) {
      await CmsItem.deleteMany({ category: 'cms_careers' });
      console.log(`🗑️  Cleared ${existing} existing career roles.`);
    }

    for (const item of DEMO_CAREERS) {
      await CmsItem.create({
        category: 'cms_careers',
        title: item.title,
        subtitle: item.subtitle,
        status: 'published',
        content: item.content,
        meta: item.meta,
      });
    }

    console.log(`✅ Seeded ${DEMO_CAREERS.length} career roles. They will show on Careers page.`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
