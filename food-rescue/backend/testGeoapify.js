const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const axios = require('axios');

async function testGeoapifyAPI() {
  try {
    console.log('🧪 Testing Geoapify Integration...\n');
    
    // Check if API key is configured
    if (!process.env.GEOAPIFY_API_KEY) {
      console.log('❌ Geoapify API key not configured in environment variables');
      return;
    }
    
    console.log('✅ Geoapify API key found');
    console.log('GEOAPIFY_API_KEY: ***REDACTED***');
    
    // Test the static map API with a sample location (New York City)
    const latitude = 40.7128;
    const longitude = -74.0060;
    
    const mapUrl = `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=600&height=400&center=lonlat:${longitude},${latitude}&zoom=15&marker=lonlat:${longitude},${latitude};type:material;color:%23ff3423;icontype:awesome&apiKey=${process.env.GEOAPIFY_API_KEY}`;
    
    console.log('\nTest: Generating static map for New York City coordinates');
    console.log('─'.repeat(50));
    
    // Make a HEAD request to avoid downloading the full image
    const response = await axios.head(mapUrl);
    
    if (response.status === 200) {
      console.log('✅ Geoapify Static Map API is working!');
      console.log(`Map URL: ${mapUrl.substring(0, 100)}...`);
      console.log('✨ Geoapify Integration Test Completed!');
    } else {
      console.log(`❌ Unexpected response status: ${response.status}`);
    }
    
  } catch (error) {
    if (error.response) {
      console.log(`❌ Geoapify API Error: ${error.response.status} ${error.response.statusText}`);
      if (error.response.status === 403) {
        console.log('Reason: Invalid API key or insufficient permissions');
      } else if (error.response.status === 429) {
        console.log('Reason: API rate limit exceeded');
      }
    } else {
      console.log(`❌ Geoapify API Error: ${error.message}`);
    }
  }
}

// Run the test
testGeoapifyAPI();