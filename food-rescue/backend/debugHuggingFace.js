const { detectFraud } = require('./utils/huggingFaceAPI');

async function debugHuggingFace() {
  console.log('Testing Hugging Face API...');
  
  // Test the detectFraud function
  const result = await detectFraud('This is a test donation');
  console.log('Fraud detection result:', result);
}

debugHuggingFace();