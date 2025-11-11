const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// Hugging Face API configuration
const HUGGINGFACE_API_URL = 'https://api-inference.huggingface.co/models';
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;

// Verify that the API key is loaded
if (!HUGGINGFACE_API_KEY) {
  console.warn('⚠️  HUGGINGFACE_API_KEY is not set in environment variables');
  console.warn('Hugging Face features will use fallback mechanisms');
}

// Initialize axios with default config for Hugging Face
const huggingFaceAPI = axios.create({
  baseURL: HUGGINGFACE_API_URL,
  headers: {
    'Authorization': `Bearer ${HUGGINGFACE_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

/**
 * Validate API key and test connectivity
 */
async function validateApiKey() {
  try {
    if (!HUGGINGFACE_API_KEY) {
      return { valid: false, error: 'API key not configured' };
    }
    
    const response = await huggingFaceAPI.get('/', { timeout: 5000 });
    return { valid: true };
  } catch (error) {
    if (error.response?.status === 401) {
      return { valid: false, error: 'Invalid or expired API key' };
    } else if (error.response?.status === 429) {
      return { valid: true, warning: 'Rate limit exceeded' };
    }
    return { valid: false, error: error.message };
  }
}

/**
 * Fraud Detection using Hugging Face sentiment analysis
 * Analyzes donation descriptions to detect spam or suspicious content
 */
async function detectFraud(description) {
  try {
    // Check if API key is available
    if (!HUGGINGFACE_API_KEY) {
      console.warn('Hugging Face API: Using fallback fraud detection (API key not configured)');
      return fallbackFraudDetection(description);
    }

    // Use a model suitable for text classification
    const model = 'distilbert-base-uncased-finetuned-sst-2-english';
    
    const response = await huggingFaceAPI.post(`/${model}`, {
      inputs: description,
      parameters: {
        return_all_scores: true
      }
    }, {
      timeout: 10000 // 10 second timeout
    });

    // Process the response to determine fraud likelihood
    const scores = response.data[0];
    const positiveScore = scores.find(s => s.label === 'POSITIVE')?.score || 0;
    const negativeScore = scores.find(s => s.label === 'NEGATIVE')?.score || 0;
    
    // Calculate confidence based on sentiment extremes
    const confidence = Math.max(positiveScore, negativeScore) * 100;
    
    // Determine verdict based on sentiment and keywords
    let verdict = 'safe';
    let reason = 'Content appears legitimate and positive';
    
    // Check for suspicious keywords
    const suspiciousKeywords = [
      'free money', 'click here', 'urgent', 'act now', 'limited time',
      'guarantee', 'no risk', 'cash', 'prize', 'winner', 'congratulations'
    ];
    
    const spamKeywords = [
      'viagra', 'casino', 'lottery', 'inheritance', 'nigerian prince',
      'miracle cure', 'enlarge', 'weight loss', 'make money fast'
    ];
    
    const lowerDescription = description.toLowerCase();
    
    // Check for spam keywords
    const hasSpamKeywords = spamKeywords.some(keyword => 
      lowerDescription.includes(keyword.toLowerCase())
    );
    
    // Check for suspicious keywords
    const hasSuspiciousKeywords = suspiciousKeywords.some(keyword => 
      lowerDescription.includes(keyword.toLowerCase())
    );
    
    if (hasSpamKeywords) {
      verdict = 'spam';
      reason = 'Contains known spam keywords';
    } else if (hasSuspiciousKeywords || negativeScore > 0.8) {
      verdict = 'suspicious';
      reason = 'Contains suspicious keywords or negative sentiment';
    } else if (negativeScore > 0.6) {
      verdict = 'suspicious';
      reason = 'Strongly negative sentiment detected';
    }
    
    return {
      verdict,
      confidence: confidence.toFixed(2),
      reason
    };
  } catch (error) {
    console.warn('Hugging Face API Error (using fallback):', error.message);
    // Return safe verdict on API failure to avoid blocking legitimate posts
    return fallbackFraudDetection(description);
  }
}

/**
 * Fallback fraud detection using keyword-based analysis only
 */
function fallbackFraudDetection(description) {
  console.log('Using fallback fraud detection method');
  
  // Check for suspicious keywords
  const suspiciousKeywords = [
    'free money', 'click here', 'urgent', 'act now', 'limited time',
    'guarantee', 'no risk', 'cash', 'prize', 'winner', 'congratulations'
  ];
  
  const spamKeywords = [
    'viagra', 'casino', 'lottery', 'inheritance', 'nigerian prince',
    'miracle cure', 'enlarge', 'weight loss', 'make money fast'
  ];
  
  const lowerDescription = description.toLowerCase();
  
  // Check for spam keywords
  const hasSpamKeywords = spamKeywords.some(keyword => 
    lowerDescription.includes(keyword.toLowerCase())
  );
  
  // Check for suspicious keywords
  const hasSuspiciousKeywords = suspiciousKeywords.some(keyword => 
    lowerDescription.includes(keyword.toLowerCase())
  );
  
  if (hasSpamKeywords) {
    return {
      verdict: 'spam',
      confidence: '90.00',
      reason: 'Contains known spam keywords (fallback detection)'
    };
  } else if (hasSuspiciousKeywords) {
    return {
      verdict: 'suspicious',
      confidence: '70.00',
      reason: 'Contains suspicious keywords (fallback detection)'
    };
  } else {
    return {
      verdict: 'safe',
      confidence: '100.00',
      reason: 'Content appears legitimate (fallback detection)'
    };
  }
}

/**
 * Predictive Insights using Hugging Face text generation
 * Analyzes trends and predicts food waste patterns
 */
async function predictWasteTrends(prompt) {
  try {
    // Check if API key is available
    if (!HUGGINGFACE_API_KEY) {
      console.warn('Hugging Face API: Using fallback waste prediction (API key not configured)');
      return fallbackWastePrediction(prompt);
    }

    // Use a model suitable for text generation
    const model = 'gpt2';
    
    const response = await huggingFaceAPI.post(`/${model}`, {
      inputs: prompt,
      parameters: {
        max_new_tokens: 50,
        temperature: 0.7,
        top_k: 50,
        top_p: 0.95
      }
    }, {
      timeout: 15000 // 15 second timeout
    });

    // Extract the generated text
    const generatedText = response.data[0]?.generated_text || '';
    
    // Process the response to extract insights
    let forecast = 'Based on current trends, food waste is expected to remain stable';
    let impact_level = 'medium';
    let suggestion = 'Continue current food rescue efforts';
    
    // Simple keyword-based analysis
    if (generatedText.toLowerCase().includes('increase') || 
        generatedText.toLowerCase().includes('rise') ||
        generatedText.toLowerCase().includes('grow')) {
      impact_level = 'high';
      forecast = 'Food waste is predicted to increase in the coming period';
      suggestion = 'Increase donor outreach and NGO partnerships';
    } else if (generatedText.toLowerCase().includes('decrease') || 
               generatedText.toLowerCase().includes('drop') ||
               generatedText.toLowerCase().includes('reduce')) {
      impact_level = 'low';
      forecast = 'Food waste is predicted to decrease in the coming period';
      suggestion = 'Maintain current rescue operations and expand to new areas';
    }
    
    return {
      forecast,
      impact_level,
      suggestion
    };
  } catch (error) {
    console.warn('Hugging Face Prediction API Error (using fallback):', error.message);
    // Return default predictions on API failure
    return fallbackWastePrediction(prompt);
  }
}

/**
 * Fallback waste prediction using keyword-based analysis
 */
function fallbackWastePrediction(prompt) {
  console.log('Using fallback waste prediction method');
  
  // Simple keyword-based analysis
  if (prompt.toLowerCase().includes('increase') || 
      prompt.toLowerCase().includes('rise') ||
      prompt.toLowerCase().includes('grow') ||
      prompt.toLowerCase().includes('more')) {
    return {
      forecast: 'Food waste trends indicate potential increase',
      impact_level: 'high',
      suggestion: 'Consider increasing donor outreach and NGO partnerships (fallback prediction)'
    };
  } else if (prompt.toLowerCase().includes('decrease') || 
             prompt.toLowerCase().includes('drop') ||
             prompt.toLowerCase().includes('reduce') ||
             prompt.toLowerCase().includes('less')) {
    return {
      forecast: 'Food waste trends indicate potential decrease',
      impact_level: 'low',
      suggestion: 'Maintain current rescue operations and expand to new areas (fallback prediction)'
    };
  } else {
    return {
      forecast: 'Current food waste patterns appear stable',
      impact_level: 'medium',
      suggestion: 'Continue monitoring trends and maintaining current operations (fallback prediction)'
    };
  }
}

module.exports = {
  detectFraud,
  predictWasteTrends,
  validateApiKey
};