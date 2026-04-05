require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('../models/User');
const { Transaction } = require('../models/Transaction');
const connectDB = require('./db');

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await User.deleteMany({});
  await Transaction.deleteMany({});

  // ─── Create Users ──────────────────────────────────────────────────────────
  console.log('Creating users...');

  const users = await User.create([
    {
      name: 'Admin User',
      email: 'admin@finance.com',
      password: 'password123',
      role: 'admin',
      isActive: true,
    },
    {
      name: 'Analyst User',
      email: 'analyst@finance.com',
      password: 'password123',
      role: 'analyst',
      isActive: true,
    },
    {
      name: 'Viewer User',
      email: 'viewer@finance.com',
      password: 'password123',
      role: 'viewer',
      isActive: true,
    },
  ]);

  const [admin, analyst] = users;
  console.log('Users created');

  // ─── Create Transactions ───────────────────────────────────────────────────
  console.log('Creating transactions...');

  await Transaction.create([
    // Admin transactions — spread across months
    {
      amount: 75000,
      type: 'income',
      category: 'salary',
      date: new Date('2024-01-01'),
      notes: 'January salary',
      createdBy: admin._id,
    },
    {
      amount: 75000,
      type: 'income',
      category: 'salary',
      date: new Date('2024-02-01'),
      notes: 'February salary',
      createdBy: admin._id,
    },
    {
      amount: 75000,
      type: 'income',
      category: 'salary',
      date: new Date('2024-03-01'),
      notes: 'March salary',
      createdBy: admin._id,
    },
    {
      amount: 20000,
      type: 'income',
      category: 'freelance',
      date: new Date('2024-01-15'),
      notes: 'Website project',
      createdBy: admin._id,
    },
    {
      amount: 15000,
      type: 'income',
      category: 'investment',
      date: new Date('2024-02-20'),
      notes: 'Stock dividends',
      createdBy: admin._id,
    },
    {
      amount: 12000,
      type: 'expense',
      category: 'rent',
      date: new Date('2024-01-05'),
      notes: 'January rent',
      createdBy: admin._id,
    },
    {
      amount: 12000,
      type: 'expense',
      category: 'rent',
      date: new Date('2024-02-05'),
      notes: 'February rent',
      createdBy: admin._id,
    },
    {
      amount: 3500,
      type: 'expense',
      category: 'food',
      date: new Date('2024-01-10'),
      notes: 'Groceries and dining',
      createdBy: admin._id,
    },
    {
      amount: 2800,
      type: 'expense',
      category: 'transport',
      date: new Date('2024-01-20'),
      notes: 'Fuel and cab',
      createdBy: admin._id,
    },
    {
      amount: 1500,
      type: 'expense',
      category: 'utilities',
      date: new Date('2024-02-12'),
      notes: 'Electricity and internet',
      createdBy: admin._id,
    },
    {
      amount: 4500,
      type: 'expense',
      category: 'shopping',
      date: new Date('2024-02-14'),
      notes: 'Clothes and gadgets',
      createdBy: admin._id,
    },
    {
      amount: 800,
      type: 'expense',
      category: 'entertainment',
      date: new Date('2024-03-05'),
      notes: 'Movies and events',
      createdBy: admin._id,
    },
    {
      amount: 2200,
      type: 'expense',
      category: 'healthcare',
      date: new Date('2024-03-15'),
      notes: 'Doctor and medicines',
      createdBy: admin._id,
    },

    // Analyst transactions
    {
      amount: 55000,
      type: 'income',
      category: 'salary',
      date: new Date('2024-01-01'),
      notes: 'January salary',
      createdBy: analyst._id,
    },
    {
      amount: 55000,
      type: 'income',
      category: 'salary',
      date: new Date('2024-02-01'),
      notes: 'February salary',
      createdBy: analyst._id,
    },
    {
      amount: 8000,
      type: 'income',
      category: 'freelance',
      date: new Date('2024-03-10'),
      notes: 'Design work',
      createdBy: analyst._id,
    },
    {
      amount: 10000,
      type: 'expense',
      category: 'rent',
      date: new Date('2024-01-05'),
      notes: 'January rent',
      createdBy: analyst._id,
    },
    {
      amount: 4000,
      type: 'expense',
      category: 'food',
      date: new Date('2024-02-08'),
      notes: 'Monthly groceries',
      createdBy: analyst._id,
    },
    {
      amount: 1200,
      type: 'expense',
      category: 'education',
      date: new Date('2024-02-25'),
      notes: 'Online courses',
      createdBy: analyst._id,
    },
    {
      amount: 900,
      type: 'expense',
      category: 'transport',
      date: new Date('2024-03-08'),
      notes: 'Monthly commute',
      createdBy: analyst._id,
    },
  ]);

  console.log('Transactions created');
  console.log('');
  console.log('Seed completed successfully');
  console.log('');
  console.log('Test credentials:');
  console.log('  Admin    → admin@finance.com    / password123');
  console.log('  Analyst  → analyst@finance.com  / password123');
  console.log('  Viewer   → viewer@finance.com   / password123');

  mongoose.connection.close();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  mongoose.connection.close();
  process.exit(1);
});