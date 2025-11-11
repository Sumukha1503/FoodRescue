const { detectFraud, predictWasteTrends } = require('../utils/huggingFaceAPI');

// @desc    Analyze donation post for fraud
// @route   POST /api/fraud/check
// @access  Private
const checkFraud = async (req, res) => {
  try {
    const { description, quantity, title } = req.body;

    if (!description || !quantity || !title) {
      return res.status(400).json({ 
        message: 'Please provide description, quantity, and title' 
      });
    }

    // Combine all text for analysis
    const fullText = `${title}. ${description}. Quantity: ${quantity}`;
    
    // Analyze with Hugging Face
    const fraudResult = await detectFraud(fullText);
    
    res.json(fraudResult);
  } catch (error) {
    console.error('Fraud detection error:', error);
    res.status(500).json({ 
      message: 'Error analyzing content',
      error: error.message 
    });
  }
};

// @desc    Predict food waste trends
// @route   POST /api/predict/waste
// @access  Private
const predictWaste = async (req, res) => {
  try {
    const { timeframe, location, category } = req.body;
    
    // Create a prompt for the prediction model
    const prompt = `Based on food donation patterns, predict food waste trends for ${timeframe || 'the coming period'}${location ? ` in ${location}` : ''}${category ? ` for ${category} items` : ''}.`;
    
    // Get prediction from Hugging Face
    const prediction = await predictWasteTrends(prompt);
    
    res.json(prediction);
  } catch (error) {
    console.error('Waste prediction error:', error);
    res.status(500).json({ 
      message: 'Error generating prediction',
      error: error.message 
    });
  }
};

module.exports = {
  checkFraud,
  predictWaste
};