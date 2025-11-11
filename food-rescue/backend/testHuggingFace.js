const { detectFraud, predictWasteTrends } = require('./utils/huggingFaceAPI');

require('dotenv').config();

async function testHuggingFaceIntegration() {
  console.log('🧪 Testing Hugging Face Integration...\n');

  try {
    console.log('Test 1: Fraud Detection');
    console.log('─'.repeat(30));

    const testCases = [
      {
        name: 'Fresh Produce Donation',
        description: 'Fresh produce donation from local grocery store'
      },
      {
        name: 'Make Money Fast!!!',
        description: 'Make money fast!!! Click here for free money'
      },
      {
        name: 'Event Leftovers',
        description: 'Event leftovers from community center'
      }
    ];

    for (const testCase of testCases) {
      console.log(`\nTest Case: ${testCase.name}`);
      console.log(`${testCase.description}`);
      
      const result = await detectFraud(testCase.description);
      
      console.log(`Verdict: ${result.verdict} (${result.confidence}%)`);
      console.log(`Reason: ${result.reason}`);
    }

    console.log('\n' + '─'.repeat(50));
    
    console.log('\nTest 2: Waste Prediction');
    console.log('─'.repeat(30));
    
    const predictionResult = await predictWasteTrends('How much food will be wasted next week?');
    
    console.log(`Forecast: ${predictionResult.forecast}`);
    console.log(`Impact Level: ${predictionResult.impact_level}`);
    console.log(`Suggestion: ${predictionResult.suggestion}`);

    console.log('\n✨ Hugging Face Integration Tests Completed!\n');
    
    // Show API status
    if (!process.env.HUGGINGFACE_API_KEY) {
      console.log('⚠️  Note: Hugging Face API key not configured. Using fallback mechanisms.');
    } else {
      console.log('⚠️  Note: Hugging Face API returning authentication errors. Using fallback mechanisms.');
      console.log('   Possible causes:');
      console.log('   - Invalid or expired API key');
      console.log('   - API key doesn\'t have proper permissions');
      console.log('   - Account has exceeded usage limits');
    }

  } catch (error) {
    console.error('❌ Error testing Hugging Face integration:');
    console.error(error.message);
  }
}

// Run the test
testHuggingFaceIntegration();