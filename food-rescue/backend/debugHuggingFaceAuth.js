const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const axios = require('axios');

async function debugHuggingFaceAuth() {
  try {
    console.log('🔍 Debugging Hugging Face API Authentication...\n');
    
    // Check if API key is configured
    const apiKey = process.env.HUGGINGFACE_API_KEY;
    if (!apiKey) {
      console.log('❌ Hugging Face API key not configured in environment variables');
      return;
    }
    
    console.log('✅ Hugging Face API key found');
    console.log(`Key: ${apiKey.substring(0, 4)}...${apiKey.substring(apiKey.length - 4)}`);
    
    // Test basic connectivity to the Hugging Face API
    console.log('\n🧪 Test 1: Basic API connectivity');
    console.log('─'.repeat(30));
    
    try {
      const response = await axios.get('https://api-inference.huggingface.co/models', {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      console.log('✅ Basic connectivity test passed');
    } catch (error) {
      console.log(`❌ Basic connectivity test failed: ${error.response?.status || error.message}`);
      if (error.response?.status === 401) {
        console.log('   This indicates an authentication issue with the API key');
        console.log('   Possible causes:');
        console.log('   - Invalid or expired API key');
        console.log('   - API key doesn\'t have proper permissions');
        console.log('   - Account has exceeded usage limits');
      }
      return;
    }
    
    // Test with a specific model for fraud detection
    console.log('\n🧪 Test 2: Fraud Detection Model');
    console.log('─'.repeat(30));
    
    try {
      const model = 'distilbert-base-uncased-finetuned-sst-2-english';
      const response = await axios.post(
        `https://api-inference.huggingface.co/models/${model}`,
        { inputs: 'This is a test donation' },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('✅ Fraud detection model test passed');
      console.log('Response:', JSON.stringify(response.data, null, 2));
    } catch (error) {
      console.log(`❌ Fraud detection model test failed: ${error.response?.status || error.message}`);
      if (error.response?.data) {
        console.log('Error details:', error.response.data);
      }
    }
    
    // Test with a specific model for text generation
    console.log('\n🧪 Test 3: Text Generation Model');
    console.log('─'.repeat(30));
    
    try {
      const model = 'gpt2';
      const response = await axios.post(
        `https://api-inference.huggingface.co/models/${model}`,
        { 
          inputs: 'Food waste prediction:',
          parameters: {
            max_new_tokens: 30,
            temperature: 0.7
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('✅ Text generation model test passed');
      console.log('Response:', JSON.stringify(response.data, null, 2));
    } catch (error) {
      console.log(`❌ Text generation model test failed: ${error.response?.status || error.message}`);
      if (error.response?.data) {
        console.log('Error details:', error.response.data);
      }
    }
    
    console.log('\n✨ Hugging Face Authentication Debug Completed!');
    
  } catch (error) {
    console.log(`❌ Unexpected error: ${error.message}`);
  }
}

// Run the debug
debugHuggingFaceAuth();