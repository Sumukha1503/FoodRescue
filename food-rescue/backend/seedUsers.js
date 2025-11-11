const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('./models/userModel');
const connectDB = require('./config/db');

dotenv.config({ path: path.resolve(__dirname, '.env') });

// Connect to database
connectDB();

const seedUsers = async () => {
  try {
    // Clear existing users (optional - comment out if you want to keep existing users)
    // await User.deleteMany({});

    const users = [
      {
        name: 'Admin User',
        email: 'admin@gmail.com',
        password: 'admin123',
        role: 'admin',
      },
      {
        name: 'Test Donor',
        email: 'donor@gmail.com',
        password: 'donor123',
        role: 'donor',
      },
      {
        name: 'Test NGO',
        email: 'ngo@gmail.com',
        password: 'ngo123',
        role: 'ngo',
      },
      {
        name: 'Test Volunteer',
        email: 'volunteer@gmail.com',
        password: 'volunteer123',
        role: 'volunteer',
      },
    ];

    for (const userData of users) {
      const userExists = await User.findOne({ email: userData.email });
      
      if (!userExists) {
        await User.create(userData);
        console.log(`✅ Created user: ${userData.email}`);
      } else {
        console.log(`⚠️  User already exists: ${userData.email}`);
      }
    }

    console.log('\n🎉 Seed complete!');
    console.log('📝 Test Credentials:');
    console.log('═'.repeat(50));
    console.log('👨‍💼 Admin:');
    console.log('  Email: admin@gmail.com');
    console.log('  Password: admin123');
    console.log('─'.repeat(50));
    console.log('🍽️  Donor:');
    console.log('  Email: donor@gmail.com');
    console.log('  Password: donor123');
    console.log('─'.repeat(50));
    console.log('🏢 NGO:');
    console.log('  Email: ngo@gmail.com');
    console.log('  Password: ngo123');
    console.log('─'.repeat(50));
    console.log('🙋 Volunteer:');
    console.log('  Email: volunteer@gmail.com');
    console.log('  Password: volunteer123');
    console.log('═'.repeat(50));

    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
