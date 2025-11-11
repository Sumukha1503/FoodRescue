const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function testGeminiAPI() {
  try {
    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY) {
      console.log('GEMINI_API_KEY is not configured in .env file');
      return;
    }

    console.log('Testing Gemini API with compatible model...');
    
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Use a compatible model (gemini-pro-latest is widely supported)
    const model = genAI.getGenerativeModel({ model: 'gemini-pro-latest' });
    
    // Test generating content
    console.log('Testing content generation...');
    const prompt = 'Say "Hello, Food Rescue!" in a professional tone.';
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('✓ Content generation successful!');
    console.log('Response:', text);
    
  } catch (error) {
    console.error('Error testing Gemini API:', error.message);
    if (error.status) {
      console.error('Status:', error.status);
    }
    if (error.statusText) {
      console.error('Status text:', error.statusText);
    }
  }
}

testGeminiAPI();