const axios = require('axios');

// Test the AI insights endpoint
async function testAdminInsights() {
  console.log('🧪 Testing Admin AI Insights...\n');

  try {
    // Step 1: Login as admin
    console.log('Step 1: Logging in as admin...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@nourishnet.com',
      password: 'admin123'
    });

    const token = loginResponse.data.token;
    console.log('✅ Login successful! Token received.\n');

    // Step 2: Get dashboard stats
    console.log('Step 2: Fetching dashboard statistics...');
    const statsResponse = await axios.get(
      'http://localhost:5000/api/admin/stats',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('✅ Dashboard Stats:');
    console.log(JSON.stringify(statsResponse.data, null, 2));
    console.log('\n');

    // Step 3: Generate AI insights
    console.log('Step 3: Generating AI insights...');
    const insightsResponse = await axios.get(
      'http://localhost:5000/api/admin/insights',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('✅ AI Insights Generated:');
    console.log('─'.repeat(60));
    console.log(insightsResponse.data.insights);
    console.log('─'.repeat(60));
    console.log('\n✨ Admin AI Insights are working perfectly!\n');

  } catch (error) {
    console.error('❌ Error testing admin insights:');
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
testAdminInsights();
