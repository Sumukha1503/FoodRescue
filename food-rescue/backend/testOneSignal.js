const { sendNotificationToAll } = require('./utils/oneSignalAPI');

require('dotenv').config();

async function testOneSignalIntegration() {
  console.log('🧪 Testing OneSignal Integration...\n');

  try {
    console.log('Checking if OneSignal API keys are configured...');
    
    if (!process.env.ONESIGNAL_APP_ID || !process.env.ONESIGNAL_API_KEY) {
      console.log('❌ OneSignal API keys are not configured in environment variables');
      console.log('Please check your .env file for ONESIGNAL_APP_ID and ONESIGNAL_API_KEY');
      return;
    }
    
    console.log('✅ OneSignal API keys found');
    console.log('ONESIGNAL_APP_ID:', process.env.ONESIGNAL_APP_ID);
    console.log('ONESIGNAL_API_KEY: ***REDACTED***');
    
    console.log('\nTest: Sending notification to all users');
    console.log('─'.repeat(40));
    
    const result = await sendNotificationToAll(
      'Food Rescue Test',
      'This is a test notification from Food Rescue platform',
      {
        type: 'test',
        timestamp: new Date().toISOString()
      }
    );
    
    if (result.success) {
      console.log('✅ Notification sent successfully!');
      console.log('Notification ID:', result.id);
      console.log('Recipients:', result.recipients);
    } else {
      console.log('❌ Failed to send notification');
      console.log('Error:', result.error);
    }

    console.log('\n✨ OneSignal Integration Test Completed!\n');

  } catch (error) {
    console.error('❌ Error testing OneSignal integration:');
    console.error(error.message);
  }
}

// Run the test
testOneSignalIntegration();