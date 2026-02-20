/**
 * Seed demo case studies into MongoDB.
 * Run: node seed-case-studies.js
 * After this, admin can edit/delete these from Case Studies page.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const CmsItem = require('./models/CmsItem');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aidamsole';

const DEMO_CASE_STUDIES = [
  {
    title: "FinCorp Global Optimization",
    industry: "Fintech",
    service: "AI Automation",
    year: "2023",
    desc: "Automating loan approval workflows using predictive AI models to reduce risk and speed up processing.",
    metrics: { main: "+300%", mainLabel: "Processing Speed", sub: "45%", subLabel: "Cost Reduction" },
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDzW32Nvur2iOQKdMAnRV-mAqfBAAGO_J781nytwZIStgEZk0diM-CtiJ-_1ucySm1W0FVqG9DNw4alfnGUOtrTgj4vjXERBdc0FTaFpjDSyeJkfl7sK33MBQPTKUO8XBgQafNKx8EiDsSFsviyoPYSNiT8qvDCja1uql7nGK1es8cW8EP7g_OpCbtgPRfOVKLU8oiSkgyfkeAx28S1bQWtk66IfWSyESb61PfAAJuzm1KpqCgg7wS6veuR0kh5y_TxEFdcv9eZofk"
  },
  {
    title: "MediCare Plus Transformation",
    industry: "Healthcare",
    service: "Data Analytics",
    year: "2024",
    desc: "Implementing real-time patient data tracking to improve diagnosis accuracy and operational efficiency.",
    metrics: { main: "99.8%", mainLabel: "Diagnosis Accuracy", sub: "12hrs/wk", subLabel: "Time Saved" },
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuACMpiGmZEsf885WnkLmaVd9dR6xMfgfnMLfDBWrdO4SOWS23r1s_ClkuuHnLAGgep_dvgxcWyYdOVHGiIVJB63M3QFXefbELBG1L2ckzbEIpo2Hx6Qr5IWVO3byIQNC_kX9rqvI_1N74fl8bblXsWZtUrwbZb4YZCxj7lrxLQxTYdzd5JD6k2IbG6WdjVtgD3grwbLiCyZLn1mV0CDkdInjgT5CCHgsxc-Osxy8ap0wDzZg0zG2omjY_mYMJJWd7zk7vOOgBeNPl0"
  },
  {
    title: "LogiTrack Systems Overhaul",
    industry: "Logistics",
    service: "IoT Integration",
    year: "2023",
    desc: "Deploying IoT sensors across the supply chain to provide real-time visibility and predictive maintenance.",
    metrics: { main: "2x Faster", mainLabel: "Delivery Speed", sub: "-90%", subLabel: "Lost Packages" },
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCf5q_0MI6TzDwbAw25xvHGGhnAUSx1ozFkOxqJ3JoMgIg_21rB6wHyNfvGjYL3321i77-EQdos75z4ZzQYxwyNL4H6sDxyyNs5sYncr_ZWTKEQ71DtTG2LvYvpK3d3Bf_S9eLPY9uCdeK4XiT-PiYdzjZDMeW_fz6RlOcJmEn8GEKrbUFSolj7koxUb7_b_gPokh1zcTb9dVBrfqOksoTPxZDo5Vs7I5vo6tbYr2eBRK0QQgn2L2hwNaQNMuCIWIDH9cFbgQgHXc4"
  },
  {
    title: "ShopifyScale Engine",
    industry: "Retail",
    service: "E-Commerce AI",
    year: "2023",
    desc: "Personalized recommendation engine driven by machine learning to increase average order value.",
    metrics: { main: "+42%", mainLabel: "Conversion Rate", sub: "12x", subLabel: "ROI" },
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBDNk3psu4gj7SBxc8HZ9ehhnLpDnD_eolqoqOqMCnpI1xc-RgGIWElKcz1NkL8BcigOCPTqQkhlEtZbqZ2cvDcD0F4G28hOdEy96VszSjOq832vWbHSXxhxjhBbwa4floxXanr4VtJe-O0BkwUMWQC8sH9vjqHfck0xqV2t3ZY1NFaxQts10XrK7xaS9GXxdoYMAxu-CMLf1IqMEAO1pv4BdnvUfhvIzl3vR5MpVO3cA5Lhx_dHaOcocpebgg1psrQVorarYMP_qs"
  },
  {
    title: "AutoDrive AI Factory",
    industry: "Manufacturing",
    service: "Automation",
    year: "2024",
    desc: "Smart factory implementation reducing downtime with predictive maintenance algorithms.",
    metrics: { main: "+25%", mainLabel: "Production Yield", sub: "~0%", subLabel: "Downtime" },
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDzClYke17k59OKNgezuZsokYvuQf7tG2DYuf4ojUbPzQibcn83Fau0IqfW8QGYhp-6FYxlpfCGlL9aVTx2HM3FEsZFdxJ2wJwFJ5vqCMr0EZaLWRUa0bqmtaho6ogEJQ-yMSbxIetqRL00nwsoWxA4-SEVOIynVtIpOwgXoYTtR1mCCoINxWO4HufGjlpbntvSAiyyJd0ibKZ-KTObYfW3qYrbsu5u72yojE34RwAHwhkEhod1DSoyciv0ORlqjiKP4cSBuf-lwEQ"
  },
  {
    title: "DataFlow Corp Migration",
    industry: "SaaS",
    service: "Cloud Migration",
    year: "2024",
    desc: "Seamless migration of legacy systems to a cloud-native architecture, ensuring scalability.",
    metrics: { main: "-60%", mainLabel: "Server Costs", sub: "99.99%", subLabel: "Uptime" },
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB6pHysQBzq5TNlgw5zTOOhs4Ikr9hvJjFeZdOTjG9ZwLKFmobGXJNwm7qXPd8312IMJ2ZMEVF9WbO8nG2FX4UX8mHlJODA7g74imVMGRxZDVQgYjHnssk6M-ae8isrGfXvZCZxXb8_4UfKEGt5FCMlgzKvFWtjSBkNNFPHjYyuLfBtbS9hj4HRit0tJWrxVPpSBl6pDRQb3lCd6WIIIVKwxT_7OCHjycAvqWTZZD7YKZKWkuZjdbkj2VgtnjnDnXZLVJt4_EhyzIw"
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await CmsItem.countDocuments({ category: 'cms_case_studies' });
    if (existing > 0) {
      console.log(`ℹ️  Found ${existing} case studies in DB. Skipping seed (run only once or when empty).`);
      console.log('   To re-seed demo items, delete existing case studies from admin first.');
      process.exit(0);
      return;
    }

    for (const s of DEMO_CASE_STUDIES) {
      await CmsItem.create({
        category: 'cms_case_studies',
        title: s.title,
        subtitle: s.industry,
        status: 'published',
        content: s.desc,
        meta: {
          industry: s.industry,
          service: s.service,
          year: s.year,
          desc: s.desc,
          images: [s.img],
          metrics: s.metrics,
          liveLink: '',
          githubLink: ''
        }
      });
    }

    console.log(`✅ Seeded ${DEMO_CASE_STUDIES.length} demo case studies. They will show on frontend and you can edit/delete from admin.`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
