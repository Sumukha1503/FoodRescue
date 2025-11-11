require('dotenv').config({ path: './.env' });

console.log('🔍 Checking API Key Configuration...\n');

// Check if required environment variables are set
const requiredKeys = [
  'GEMINI_API_KEY',
  'HUGGINGFACE_API_KEY',
  'ONESIGNAL_APP_ID',
  'ONESIGNAL_API_KEY',
  'GEOAPIFY_API_KEY'
];

let allKeysPresent = true;

requiredKeys.forEach(key => {
  if (process.env[key]) {
    console.log(`✅ ${key}: Configured`);
    // Show first and last 4 characters for verification (hide the middle)
    if (key.includes('KEY') || key.includes('SECRET')) {
      const value = process.env[key];
      if (value === 'YOUR_GEOAPIFY_API_KEY_HERE') {
        console.log(`   Value: ${value} (Placeholder - needs to be replaced with actual key)`);
      } else {
        console.log(`   Value: ${value.substring(0, 4)}...${value.substring(value.length - 4)}`);
      }
    } else {
      console.log(`   Value: ${process.env[key]}`);
    }
  } else {
    console.log(`❌ ${key}: Missing`);
    allKeysPresent = false;
  }
});

console.log('\n' + '─'.repeat(50));

if (allKeysPresent) {
  console.log('🎉 All API keys are configured!');
  console.log('\nNext steps:');
  console.log('1. Run individual API tests to verify functionality:');
  console.log('   - node testGeminiAPI.js');
  console.log('   - node testHuggingFace.js');
  console.log('   - node testOneSignal.js');
  console.log('\n2. Check backend logs for any API errors during runtime');
  console.log('\n⚠️  Note: Hugging Face API is configured but returning authentication errors');
  console.log('⚠️  Note: System uses fallback mechanisms to ensure continued operation');
} else {
  console.log('⚠️  Some API keys are missing. Please check your .env file.');
}

// Additional checks for specific services
console.log('\n🔍 Additional Service Checks:\n');

// Check MongoDB connection string
if (process.env.MONGO_URI) {
  console.log(`✅ MONGO_URI: Configured`);
  // Show just the database name for privacy
  const dbMatch = process.env.MONGO_URI.match(/\/([^\/\?]+)(\?.*)?$/);
  if (dbMatch) {
    console.log(`   Database: ${dbMatch[1]}`);
  }
} else {
  console.log(`❌ MONGO_URI: Missing`);
}

// Check JWT secret
if (process.env.JWT_SECRET) {
  console.log(`✅ JWT_SECRET: Configured`);
  console.log(`   Value: ${process.env.JWT_SECRET.substring(0, 4)}...${process.env.JWT_SECRET.substring(process.env.JWT_SECRET.length - 4)}`);
} else {
  console.log(`❌ JWT_SECRET: Missing`);
}