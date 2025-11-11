const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/userModel');
const connectDB = require('./config/db');

dotenv.config();

// Connect to database
connectDB();

const updateAdminUser = async () => {
  try {
    // Update the admin user to have admin role
    const result = await User.updateOne(
      { email: 'admin@foodrescue.com' },
      { $set: { role: 'admin' } }
    );

    if (result.modifiedCount > 0) {
      console.log('✅ Admin user updated successfully!');
    } else {
      console.log('⚠️  Admin user already has admin role or doesn\'t exist');
    }

    console.log('\\n📝 Admin Credentials:');
    console.log('═'.repeat(50));
    console.log('Email: admin@foodrescue.com');
    console.log('Password: admin123');
    console.log('Role: admin');
    console.log('═'.repeat(50));

    process.exit(0);
  } catch (error) {
    console.error('Error updating admin user:', error);
    process.exit(1);
  }
};

updateAdminUser();
