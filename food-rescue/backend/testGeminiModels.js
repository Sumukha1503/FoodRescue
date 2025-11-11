const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function testGeminiModels() {
  try {
    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY) {
      console.log('❌ GEMINI_API_KEY is not configured in .env file');
      return;
    }

    console.log('🔍 Testing Google Gemini API Key and Models...\n');
    
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Test different models in order of preference
    const modelsToTest = [
      'gemini-pro-latest',
      'gemini-1.5-pro-latest',
      'gemini-1.5-flash-latest',
      'gemini-2.0-flash',
      'gemini-2.0-flash-001'
    ];
    
    for (const modelName of modelsToTest) {
      try {
        console.log(`🧪 Testing model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        
        // Test generating content
        const prompt = 'Say "Hello, Food Rescue!" in a professional tone.';
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        console.log(`✅ ${modelName}: Content generation successful!`);
        console.log(`   Response: ${text.substring(0, 50)}...\n`);
        return modelName; // Return the first working model
      } catch (error) {
        console.log(`❌ ${modelName}: ${error.message}`);
        if (error.status) {
          console.log(`   Status: ${error.status}`);
        }
        console.log('');
      }
    }
    
    console.log('⚠️  No models worked. Check your API key or try again later.');
    
  } catch (error) {
    console.error('Error testing Gemini API:', error.message);
  }
}

testGeminiModels();