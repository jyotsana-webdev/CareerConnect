require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// We import the model directly to bypass middleware for seeding
const User = require('../models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    process.exit(1);
  }
};

const seedAdmin = async () => {
  await connectDB();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@careerconnect.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
  const adminName = process.env.ADMIN_NAME || 'Super Admin';

  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    console.log('⚠️  Admin already exists:', adminEmail);
    process.exit(0);
  }

  const admin = await User.create({
    name: adminName,
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
  });

  console.log('✅ Admin created successfully!');
  console.log('   Email:', adminEmail);
  console.log('   Password:', adminPassword);
  console.log('   ID:', admin._id);
  console.log('\n⚠️  IMPORTANT: Change the admin password after first login!');

  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
