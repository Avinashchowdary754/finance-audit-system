require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

const users = [
  {
    name: 'Super Admin',
    email: 'admin@financeaudit.com',
    password: 'Admin@1234',
    role: 'ADMIN',
    status: 'ACTIVE',
  },
  {
    name: 'Alice Analyst',
    email: 'analyst@financeaudit.com',
    password: 'Analyst@1234',
    role: 'ANALYST',
    status: 'ACTIVE',
  },
  {
    name: 'Bob Analyst',
    email: 'analyst2@financeaudit.com',
    password: 'Analyst@1234',
    role: 'ANALYST',
    status: 'ACTIVE',
  },
  {
    name: 'Victor Viewer',
    email: 'viewer@financeaudit.com',
    password: 'Viewer@1234',
    role: 'VIEWER',
    status: 'ACTIVE',
  },
];

const categories = ['Sales Revenue', 'Consulting', 'Rent', 'Utilities', 'Payroll', 'Marketing', 'Office Supplies', 'Travel', 'Software Subscriptions', 'Tax'];

const recordTemplates = [
  { type: 'INCOME', category: 'Sales Revenue', amount: 15000, notes: 'Q1 product sales' },
  { type: 'INCOME', category: 'Consulting', amount: 8500, notes: 'Client advisory services' },
  { type: 'INCOME', category: 'Sales Revenue', amount: 22000, notes: 'Enterprise license renewal' },
  { type: 'EXPENSE', category: 'Rent', amount: 3500, notes: 'Monthly office rent' },
  { type: 'EXPENSE', category: 'Utilities', amount: 450, notes: 'Electricity & internet' },
  { type: 'EXPENSE', category: 'Payroll', amount: 45000, notes: 'March payroll processing' },
  { type: 'EXPENSE', category: 'Marketing', amount: 2800, notes: 'Social media campaigns' },
  { type: 'INCOME', category: 'Consulting', amount: 12000, notes: 'Strategy consulting retainer' },
  { type: 'EXPENSE', category: 'Software Subscriptions', amount: 1200, notes: 'Annual SaaS tools' },
  { type: 'EXPENSE', category: 'Travel', amount: 3200, notes: 'Client site visit expenses' },
  { type: 'INCOME', category: 'Sales Revenue', amount: 9800, notes: 'New customer onboarding' },
  { type: 'EXPENSE', category: 'Office Supplies', amount: 650, notes: 'Printer ink and stationery' },
  { type: 'INCOME', category: 'Sales Revenue', amount: 17500, notes: 'Product upgrade revenue' },
  { type: 'EXPENSE', category: 'Tax', amount: 8000, notes: 'Quarterly tax payment' },
  { type: 'EXPENSE', category: 'Marketing', amount: 4500, notes: 'Trade show sponsorship' },
];

async function seed() {
  console.log('🌱 Starting database seed...\n');

  // Clean up existing data
  console.log('🧹 Cleaning existing data...');
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();
  console.log('   Done.\n');

  // Create users
  console.log('👤 Creating users...');
  const createdUsers = [];
  for (const userData of users) {
    const hashedPassword = await bcrypt.hash(userData.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: { ...userData, password: hashedPassword },
    });
    createdUsers.push(user);
    console.log(`   ✅ ${user.role}: ${user.email} / ${userData.password}`);
  }

  const admin = createdUsers.find(u => u.role === 'ADMIN');
  const analyst1 = createdUsers.find(u => u.email === 'analyst@financeaudit.com');
  const analyst2 = createdUsers.find(u => u.email === 'analyst2@financeaudit.com');

  // Create financial records
  console.log('\n💰 Creating financial records...');

  const getRandomDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo));
    return d;
  };

  for (let i = 0; i < recordTemplates.length; i++) {
    const template = recordTemplates[i];
    const creator = i % 2 === 0 ? analyst1 : analyst2;
    const status = i < 8 ? 'APPROVED' : i < 12 ? 'PENDING' : 'REJECTED';

    const record = await prisma.financialRecord.create({
      data: {
        ...template,
        date: getRandomDate(90),
        status,
        createdById: creator.id,
        ...(status === 'APPROVED' && {
          approvedById: admin.id,
          approvedAt: new Date(),
        }),
        ...(status === 'REJECTED' && {
          approvedById: admin.id,
          approvedAt: new Date(),
          rejectionNote: 'Does not match supporting documentation',
        }),
      },
    });

    console.log(`   ✅ [${status}] ${record.type} - ${record.category}: $${record.amount}`);
  }

  console.log('\n✨ Seed completed successfully!\n');
  console.log('─'.repeat(50));
  console.log('🔐 Login credentials:');
  console.log('─'.repeat(50));
  for (const u of users) {
    console.log(`   ${u.role.padEnd(10)} | ${u.email.padEnd(35)} | ${u.password}`);
  }
  console.log('─'.repeat(50));
  console.log('\n📖 Swagger docs: http://localhost:5000/api/docs');
  console.log('❤️  Health check: http://localhost:5000/api/v1/health\n');
}

seed()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
