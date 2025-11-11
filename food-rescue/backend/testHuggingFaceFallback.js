const { detectFraud, predictWasteTrends } = require('./utils/huggingFaceAPI');

async function testHuggingFaceFallback() {
  console.log('🧪 Testing Hugging Face Fallback Mechanisms...\n');
  
  // Test fraud detection with fallback
  console.log('Test 1: Fraud Detection with Fallback');
  console.log('─'.repeat(40));
  
  const testCases = [
    'Fresh produce donation from local grocery store',
    'Make money fast!!! Click here for free money',
    'Event leftovers from community center'
  ];
  
  for (const testCase of testCases) {
    console.log(`\nTesting: "${testCase}"`);
    const result = await detectFraud(testCase);
    console.log(`Result: ${result.verdict} (${result.confidence}%) - ${result.reason}`);
  }
  
  // Test waste prediction with fallback
  console.log('\n\nTest 2: Waste Prediction with Fallback');
  console.log('─'.repeat(40));
  
  const predictionPrompts = [
    'How much food will be wasted next week?',
    'What are the trends for food waste reduction?',
    'Will food waste increase during the holidays?'
  ];
  
  for (const prompt of predictionPrompts) {
    console.log(`\nPrompt: "${prompt}"`);
    const result = await predictWasteTrends(prompt);
    console.log(`Forecast: ${result.forecast}`);
    console.log(`Impact Level: ${result.impact_level}`);
    console.log(`Suggestion: ${result.suggestion}`);
  }
  
  console.log('\n✨ Hugging Face Fallback Testing Completed!');
}

testHuggingFaceFallback();