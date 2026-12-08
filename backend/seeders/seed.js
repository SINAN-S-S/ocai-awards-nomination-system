const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Award = require('../models/Award');
const Nomination = require('../models/Nomination');
const Counter = require('../models/Counter');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const sampleCustomers = [
  {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    mobile: '+1-555-0101',
    password: 'Password123',
    role: 'customer',
  },
  {
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    mobile: '+1-555-0102',
    password: 'Password123',
    role: 'customer',
  },
  {
    name: 'Liam Carter',
    email: 'liam.carter@example.com',
    mobile: '+1-555-0103',
    password: 'Password123',
    role: 'customer',
  },
  {
    name: 'Sofia Alvarez',
    email: 'sofia.alvarez@example.com',
    mobile: '+1-555-0104',
    password: 'Password123',
    role: 'customer',
  },
  {
    name: 'Noah Kim',
    email: 'noah.kim@example.com',
    mobile: '+1-555-0105',
    password: 'Password123',
    role: 'customer',
  },
];

const sampleAwards = [
  {
    title: 'Emerging Digital Innovator Award',
    description:
      'Recognizes individuals building impactful software, digital tools, or community technology initiatives that solve everyday problems.',
    eligibilityCriteria:
      'Open to innovators aged 8 and above who have launched or contributed meaningfully to a digital project in the past 24 months.',
    isActive: true,
  },
  {
    title: 'Young Changemaker Excellence Award',
    description:
      'Honors young leaders driving measurable social, environmental, or educational change in their schools or local communities.',
    eligibilityCriteria:
      'Open to nominees demonstrating verified community leadership, grassroots volunteering, or civic advocacy.',
    isActive: true,
  },
  {
    title: 'Creative Arts & Storytelling Award',
    description:
      'Celebrates originality in visual arts, digital media, literature, music, or multimedia storytelling.',
    eligibilityCriteria:
      'Nominees must present an original portfolio or publicly accessible creative work produced within the last two years.',
    isActive: true,
  },
  {
    title: 'Sustainable Impact Leadership Award',
    description:
      'Acknowledges pioneers advancing clean energy, waste reduction, conservation, or climate literacy.',
    eligibilityCriteria:
      'Applicants must demonstrate tangible environmental impact or measurable sustainability outcomes.',
    isActive: true,
  },
  {
    title: 'STEM Research & Discovery Award',
    description:
      'Highlights promising breakthroughs, science fair achievements, and applied research in science, technology, engineering, or mathematics.',
    eligibilityCriteria:
      'Open to students, researchers, and independent builders with documented STEM projects or publications.',
    isActive: true,
  },
  {
    title: 'Legacy Community Heritage Award (2025 Archive)',
    description:
      'Special archival recognition category from the previous cycle honoring long-standing cultural preservation efforts.',
    eligibilityCriteria:
      'Currently closed for 2026 nominations; retained for historical reference.',
    isActive: false,
  },
];

async function runSeeder() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'OCAI Chief Administrator';
  const adminMobile = process.env.ADMIN_MOBILE || '+1-555-0100';

  if (!mongoUri) {
    throw new Error('MONGODB_URI (or MONGO_URI) is required in .env to run the seeder');
  }
  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env before seeding');
  }

  await connectDB(mongoUri);
  console.log('Connected to MongoDB for seeding...');

  // 1. Seed Admin User idempotently
  let adminUser = await User.findOne({ email: adminEmail.toLowerCase() });
  if (!adminUser) {
    adminUser = await User.create({
      name: adminName,
      email: adminEmail.toLowerCase(),
      mobile: adminMobile,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Created admin account: ${adminUser.email}`);
  } else {
    console.log(`Admin account already exists: ${adminUser.email}`);
  }

  // 2. Seed Sample Customers idempotently
  const customerMap = {};
  for (const customerData of sampleCustomers) {
    let customer = await User.findOne({ email: customerData.email });
    if (!customer) {
      customer = await User.create(customerData);
      console.log(`Created customer: ${customer.email}`);
    }
    customerMap[customer.email] = customer;
  }

  // 3. Seed Sample Awards idempotently
  const awardMap = {};
  for (const awardData of sampleAwards) {
    let award = await Award.findOne({ title: awardData.title });
    if (!award) {
      award = await Award.create(awardData);
      console.log(`Created award: ${award.title}`);
    }
    awardMap[award.title] = award;
  }

  // 4. Seed Sample Nominations idempotently
  const sampleNominations = [
    {
      nominationId: 'OCAI-2026-00001',
      userEmail: 'aarav.mehta@example.com',
      awardTitle: 'Emerging Digital Innovator Award',
      nominationType: 'self',
      nomineeName: 'Aarav Mehta',
      ageGroup: '18+',
      mobile: '+1-555-0101',
      email: 'aarav.mehta@example.com',
      socialMediaUrl: 'https://linkedin.com/in/aarav-mehta-demo',
      biography:
        'Built an open-source accessibility browser toolkit used by over 4,000 students with visual impairments across regional community colleges.',
      status: 'Accepted',
      adminRemarks: 'Strong measurable accessibility impact and verifiable open-source adoption.',
      reviewedBy: adminUser._id,
      reviewedAt: new Date('2026-02-10T10:00:00Z'),
      submittedAt: new Date('2026-02-01T09:15:00Z'),
    },
    {
      nominationId: 'OCAI-2026-00002',
      userEmail: 'aarav.mehta@example.com',
      awardTitle: 'STEM Research & Discovery Award',
      nominationType: 'someone_else',
      nomineeName: 'Maya Mehta',
      ageGroup: '8-17',
      mobile: '+1-555-0111',
      email: 'maya.mehta.youth@example.com',
      socialMediaUrl: 'https://github.com/maya-mehta-stem-demo',
      biography:
        'Designed a low-cost Arduino soil-moisture sensor network that helped neighborhood urban gardens reduce water waste by 32 percent.',
      guardianDetails: {
        name: 'Aarav Mehta',
        relationship: 'Older Brother / Legal Guardian',
        mobile: '+1-555-0101',
        email: 'aarav.mehta@example.com',
      },
      status: 'Pending',
      adminRemarks: '',
      submittedAt: new Date('2026-02-12T14:30:00Z'),
    },
    {
      nominationId: 'OCAI-2026-00003',
      userEmail: 'priya.nair@example.com',
      awardTitle: 'Young Changemaker Excellence Award',
      nominationType: 'self',
      nomineeName: 'Priya Nair',
      ageGroup: '18+',
      mobile: '+1-555-0102',
      email: 'priya.nair@example.com',
      socialMediaUrl: 'https://linkedin.com/in/priya-nair-community',
      biography:
        'Founded a weekend digital literacy workshop series that trained 250 senior citizens in safe online banking and telehealth navigation.',
      status: 'Accepted',
      adminRemarks: 'Well-documented community program with clear beneficiary outcomes.',
      reviewedBy: adminUser._id,
      reviewedAt: new Date('2026-02-14T11:20:00Z'),
      submittedAt: new Date('2026-02-03T16:45:00Z'),
    },
    {
      nominationId: 'OCAI-2026-00004',
      userEmail: 'liam.carter@example.com',
      awardTitle: 'Creative Arts & Storytelling Award',
      nominationType: 'self',
      nomineeName: 'Liam Carter',
      ageGroup: '18+',
      mobile: '+1-555-0103',
      email: 'liam.carter@example.com',
      socialMediaUrl: 'https://instagram.com/liamcarter.art.demo',
      biography:
        'Created an illustrated documentary series spotlighting disappearing artisanal trades across small coastal towns.',
      status: 'Pending',
      adminRemarks: '',
      submittedAt: new Date('2026-02-15T08:10:00Z'),
    },
    {
      nominationId: 'OCAI-2026-00005',
      userEmail: 'sofia.alvarez@example.com',
      awardTitle: 'Sustainable Impact Leadership Award',
      nominationType: 'someone_else',
      nomineeName: 'Mateo Alvarez',
      ageGroup: '8-17',
      mobile: '+1-555-0114',
      email: 'mateo.alvarez@example.com',
      socialMediaUrl: 'https://youtube.com/@mateo-eco-club-demo',
      biography:
        'Organized a district-wide school composting initiative diverting 1.8 tons of organic cafeteria waste from landfills in one semester.',
      guardianDetails: {
        name: 'Sofia Alvarez',
        relationship: 'Mother',
        mobile: '+1-555-0104',
        email: 'sofia.alvarez@example.com',
      },
      status: 'Pending',
      adminRemarks: '',
      submittedAt: new Date('2026-02-16T12:00:00Z'),
    },
    {
      nominationId: 'OCAI-2026-00006',
      userEmail: 'noah.kim@example.com',
      awardTitle: 'Emerging Digital Innovator Award',
      nominationType: 'self',
      nomineeName: 'Noah Kim',
      ageGroup: '18+',
      mobile: '+1-555-0105',
      email: 'noah.kim@example.com',
      socialMediaUrl: 'https://github.com/noahkim-dev-demo',
      biography:
        'Submitted an early-stage prototype for a peer-to-peer book lending web app intended for local neighborhood libraries.',
      status: 'Rejected',
      adminRemarks:
        'Project is currently in early concept stage without deployed usage metrics. Encouraged to reapply next cycle.',
      reviewedBy: adminUser._id,
      reviewedAt: new Date('2026-02-18T15:40:00Z'),
      submittedAt: new Date('2026-02-05T10:20:00Z'),
    },
  ];

  for (const item of sampleNominations) {
    const user = customerMap[item.userEmail];
    const award = awardMap[item.awardTitle];
    if (!user || !award) continue;

    const existing = await Nomination.findOne({
      $or: [
        { nominationId: item.nominationId },
        { userId: user._id, awardId: award._id },
      ],
    });

    if (!existing) {
      await Nomination.create({
        nominationId: item.nominationId,
        userId: user._id,
        awardId: award._id,
        nominationType: item.nominationType,
        nomineeName: item.nomineeName,
        ageGroup: item.ageGroup,
        mobile: item.mobile,
        email: item.email,
        socialMediaUrl: item.socialMediaUrl,
        biography: item.biography,
        guardianDetails: item.guardianDetails,
        status: item.status,
        adminRemarks: item.adminRemarks,
        reviewedBy: item.reviewedBy || null,
        reviewedAt: item.reviewedAt || null,
        submittedAt: item.submittedAt,
      });
      console.log(`Created nomination: ${item.nominationId}`);
    }
  }

  // Ensure Counter matches the highest existing sequence number
  const allNominations = await Nomination.find().select('nominationId');
  let maxSeq = 0;
  for (const nom of allNominations) {
    const parts = nom.nominationId.split('-');
    const num = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(num) && num > maxSeq) {
      maxSeq = num;
    }
  }

  await Counter.findByIdAndUpdate(
    'nomination_2026',
    { $max: { seq: maxSeq } },
    { upsert: true, new: true }
  );

  console.log(`Database seeding complete. Nomination counter synced at ${maxSeq}.`);
  await mongoose.disconnect();
}

runSeeder().catch(async (error) => {
  console.error('Seeder failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});

