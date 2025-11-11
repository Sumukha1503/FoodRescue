const axios = require('axios');

// Test the chat API endpoint
async function testChatAPI() {
  console.log('🧪 Testing Chat API...\n');

  // First, login to get a token
  try {
    console.log('Step 1: Logging in...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@nourishnet.com',
      password: 'admin123'
    });

    const token = loginResponse.data.token;
    console.log('✅ Login successful! Token received.\n');

    // Test the chat endpoint
    console.log('Step 2: Sending chat message...');
    const chatResponse = await axios.post(
      'http://localhost:5000/api/chat',
      {
        question: 'How does Food Rescue work?'
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('✅ Chat API Response:');
    console.log('─'.repeat(60));
    console.log(chatResponse.data.response);
    console.log('─'.repeat(60));
    console.log('\n✨ Chat API is working perfectly!\n');

  } catch (error) {
    console.error('❌ Error testing chat API:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else if (error.request) {
      console.error('No response received. Is the server running?');
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Run the test
testChatAPI();
