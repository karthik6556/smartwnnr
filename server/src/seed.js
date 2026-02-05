const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Content = require('./models/Content');
const Order = require('./models/Order');

const sampleUsers = [
  { name: 'Ava Mitchell', email: 'ava@smartwnnr.dev', role: 'manager', status: 'active' },
  { name: 'Noah Brooks', email: 'noah@smartwnnr.dev', role: 'analyst', status: 'active' },
  { name: 'Mila Ortiz', email: 'mila@smartwnnr.dev', role: 'viewer', status: 'active' },
  { name: 'Liam Carter', email: 'liam@smartwnnr.dev', role: 'viewer', status: 'pending' },
  { name: 'Zara Singh', email: 'zara@smartwnnr.dev', role: 'analyst', status: 'active' },
  { name: 'Ethan Lee', email: 'ethan@smartwnnr.dev', role: 'viewer', status: 'disabled' }
];

const sampleContent = [
  {
    title: 'Q1 Growth Playbook',
    summary: 'Tactical overview of pipeline, conversion, and uplift opportunities.',
    status: 'published',
    category: 'Strategy',
    tags: ['growth', 'pipeline'],
    views: 1420
  },
  {
    title: 'Customer Health Scorecard',
    summary: 'Signals for retention risk and expansion opportunities.',
    status: 'published',
    category: 'Retention',
    tags: ['customer', 'health'],
    views: 980
  },
  {
    title: 'Executive Weekly Digest',
    summary: 'Auto-generated leadership brief for weekly performance.',
    status: 'draft',
    category: 'Reporting',
    tags: ['executive', 'digest'],
    views: 640
  },
  {
    title: 'Expansion Playbook',
    summary: 'Cross-sell and up-sell playbook for key accounts.',
    status: 'published',
    category: 'Revenue',
    tags: ['expansion'],
    views: 1110
  },
  {
    title: 'Onboarding Journey Map',
    summary: 'Mapped onboarding steps with time-to-value metrics.',
    status: 'archived',
    category: 'Operations',
    tags: ['onboarding'],
    views: 460
  }
];

const randomDateWithinDays = (days) => {
  const now = new Date();
  const past = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()));
};

const seedDatabase = async () => {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@smartwnnr.dev';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    await User.create({
      name: 'Admin User',
      email: adminEmail,
      passwordHash,
      role: 'admin',
      status: 'active',
      provider: 'local'
    });

    const demoUsers = await Promise.all(
      sampleUsers.map(async (user) => ({
        ...user,
        passwordHash: await bcrypt.hash('Welcome@123', 10),
        provider: 'local',
        lastLogin: randomDateWithinDays(7),
        createdAt: randomDateWithinDays(14)
      }))
    );

    await User.insertMany(demoUsers);
  }

  const contentCount = await Content.countDocuments();
  if (contentCount === 0) {
    await Content.insertMany(sampleContent);
  }

  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    const orders = Array.from({ length: 24 }, () => ({
      customerName: `Customer ${Math.ceil(Math.random() * 40)}`,
      total: Math.round((120 + Math.random() * 890) * 100) / 100,
      status: 'paid',
      createdAt: randomDateWithinDays(14)
    }));

    await Order.insertMany(orders);
  }
};

module.exports = { seedDatabase };
