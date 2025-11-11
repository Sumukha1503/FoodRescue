require('dotenv').config({ path: './.env' });
const axios = require('axios');

async function testLocationFeature() {
  try {
    console.log('🧪 Testing Location Feature...\n');
    
    // First, let's login to get a token
    const loginData = {
      email: 'admin@example.com',
      password: 'admin123'
    };
    
    console.log('Attempting to login...');
    
    try {
      const loginResponse = await axios.post('http://localhost:5000/api/auth/login', loginData);
      const token = loginResponse.data.token;
      
      console.log('✅ Login successful!');
      
      // Test the location preview endpoint with authentication
      const testData = {
        latitude: 40.7128,
        longitude: -74.0060
      };
      
      console.log('\nSending location data to backend:');
      console.log(testData);
      
      const response = await axios.post('http://localhost:5000/api/food/location-preview', testData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('\n✅ Location preview generated successfully!');
      console.log('Response:', response.data);
      
      // Check if the API key is being used
      if (response.data.map_preview_url.includes(process.env.GEOAPIFY_API_KEY)) {
        console.log('\n✅ Geoapify API key is being used correctly!');
      } else {
        console.log('\n⚠️  Geoapify API key may not be included in the URL');
      }
      
    } catch (loginError) {
      console.log('Login failed, testing without authentication...');
      
      // Test the location preview endpoint without authentication
      const testData = {
        latitude: 40.7128,
        longitude: -74.0060
      };
      
      console.log('\nSending location data to backend:');
      console.log(testData);
      
      const response = await axios.post('http://localhost:5000/api/food/location-preview', testData);
      
      console.log('\n✅ Location preview generated successfully!');
      console.log('Response:', response.data);
      
      // Check if the API key is being used
      if (response.data.map_preview_url.includes(process.env.GEOAPIFY_API_KEY)) {
        console.log('\n✅ Geoapify API key is being used correctly!');
      } else {
        console.log('\n⚠️  Geoapify API key may not be included in the URL');
      }
    }
    
  } catch (error) {
    console.error('❌ Location feature test failed:');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
  }
}

testLocationFeature();