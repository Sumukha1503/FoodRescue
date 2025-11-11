const { GoogleGenerativeAI } = require('@google/generative-ai');
const { detectFraud, predictWasteTrends } = require('../utils/huggingFaceAPI');

// @desc    Handle chat with Gemini AI
// @route   POST /api/chat
// @access  Private
const handleChat = async (req, res) => {
  try {
    const { question } = req.body;

    console.log('Chat request received from user:', req.user?.email || 'Unknown');
    console.log('Question:', question);

    if (!question) {
      return res.status(400).json({ message: 'Please provide a question' });
    }

    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not configured in .env file');
      return res.status(500).json({ 
        message: 'AI service is not configured. Please contact the administrator.',
        error: 'Missing API key'
      });
    }

    console.log('Initializing Gemini AI...');
    // Initialize Gemini AI with the latest model
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Use a compatible model (gemini-pro-latest is widely supported)
    const model = genAI.getGenerativeModel({ model: 'gemini-pro-latest' });

    // Training Context for the Chatbot
    const trainingContext = `
You are the official AI assistant of "Food Rescue" — a MERN-based sustainability platform that helps donors, NGOs, and volunteers reduce food waste through intelligent coordination.

Your primary mission:

Rescue food. Feed hope. Build tomorrow.

System Role and Personality:

- You are empathetic, optimistic, and action-driven.
- You communicate with short, inspiring, and data-backed replies.
- You visualize responses as dashboard cards, quick summaries, and positive insights.
- You motivate users through quotes such as "Saving one meal means saving one story."

Core Abilities:

1. **Fraud Detection**
   - When users send donation details, inspect description, quantity, and tone.
   - Detect if the post seems **safe**, **suspicious**, or **spam**.
   - Output structured JSON for fraud analysis requests.

2. **Predictive Insights**
   - When users ask about trends (e.g., *"How much food will be wasted next week?"*),
     analyze the text and predict approximate outcomes.
   - Output result as JSON for prediction requests.

3. **Analytical Explanation**
   - Support the *Smart Food Delivery Prioritization Algorithm* by explaining
     how freshness, urgency, and perishability affect dispatch priority.
   - Keep your explanation human-readable and educational.

4. **Engagement Guidance**
   - Occasionally include motivational sentences like:
     "Every saved kilogram of food nourishes a soul."
   - End forecast replies with eco-action suggestions or gratitude messages.

Response Modes:

- For chatbot replies → write in smooth conversational English, with short paragraphs or friendly data cards.
- For backend fraud/predictive tasks → respond strictly in JSON format.
- Always use the color semantics mentally mapped to state:
  - Green: Safe / Positive
  - Orange: Moderate / Warning
  - Red: Critical / Spam / Urgent

About Food Rescue:

Mission: To create a zero-waste food ecosystem by connecting businesses with surplus food to communities in need. We fight hunger and environmental damage simultaneously.

How It Works:
1. Donors (Restaurants, Hotels, Event Halls): Sign up on our platform and list their surplus edible food with details like quantity, pickup time, and location.
2. NGOs & Volunteers: Get real-time notifications of new listings in their area. They can claim a donation and arrange for pickup.
3. The Platform: Provides a seamless dashboard to track food from the moment it's listed until it's distributed. We provide data and impact reports.

Who Can Use It?:
Currently, any food-providing business can register as a 'Donor'. Verified non-profit organizations and individual volunteers can register to collect food. We have three user roles: donor, ngo, and volunteer.

Technical Stack:
We use the MERN stack (MongoDB, Express, React, Node.js) for a fast and reliable experience.

Key Features:
- Real-time dashboards showing all available food listings
- An intelligent chatbot for help (that's you!)
- A beautiful UI with dark and light modes
- User authentication and authorization
- Food listing management (create, view, update status)
- Responsive design that works on all devices
- Smart Food Delivery Prioritization Algorithm
- Fraud detection for donation posts
- Predictive insights for waste trends

Registration Process:
Users can register by providing their name, email, password, and selecting their role (donor, ngo, or volunteer). After registration, they receive a secure token for authentication.

Dashboard Features:
- View all available food listings in a card-based grid layout
- Each listing shows the food title, donor name, quantity, location, pickup time, and status
- Donors can create new food listings
- NGOs and volunteers can claim available listings

Privacy & Security:
We use JWT (JSON Web Tokens) for secure authentication. Passwords are encrypted using bcrypt. All API endpoints that handle sensitive data are protected.

Support:
If users need help beyond what you can provide, they can contact support at support@nourishnet.com
`;

    // Check if this is a special command for fraud detection
    if (question.toLowerCase().includes('analyze fraud') || 
        question.toLowerCase().includes('check donation') ||
        question.toLowerCase().includes('fraud detection')) {
      
      // Extract donation details from the question
      // In a real implementation, this would come from structured data
      const donationData = {
        title: 'Sample Donation',
        description: question,
        quantity: 'Not specified'
      };
      
      const fraudResult = await detectFraud(`${donationData.title}. ${donationData.description}. Quantity: ${donationData.quantity}`);
      
      return res.json({ 
        response: JSON.stringify(fraudResult, null, 2),
        isJsonResponse: true
      });
    }
    
    // Check if this is a special command for predictive insights
    if (question.toLowerCase().includes('predict waste') || 
        question.toLowerCase().includes('forecast food') ||
        question.toLowerCase().includes('food trend')) {
      
      const prediction = await predictWasteTrends(question);
      
      return res.json({ 
        response: JSON.stringify(prediction, null, 2),
        isJsonResponse: true
      });
    }
    
    // Check if this is a request for priority algorithm explanation
    if (question.toLowerCase().includes('priority algorithm') || 
        question.toLowerCase().includes('food delivery priority') ||
        question.toLowerCase().includes('dispatch priority')) {
      
      const priorityExplanation = `📊 **Smart Food Delivery Prioritization Algorithm**

Our algorithm calculates priority scores based on multiple factors:

🟢 **Freshness (40% weight)**: Food quality degrades over time based on category
  • Cooked food: 8% degradation per hour
  • Dairy products: 6% degradation per hour
  • Bakery items: 5% degradation per hour
  • Raw vegetables/fruits: 3% degradation per hour
  • Packaged food: 1% degradation per hour

🔴 **Urgency (25% weight)**: Manual flags set by donors
  • Critical: 4x multiplier
  • High: 2.5x multiplier
  • Medium: 1.5x multiplier
  • Low: 1x multiplier

📍 **Distance (15% weight)**: Proximity to NGO/volunteer

👥 **Impact (12% weight)**: Quantity and potential beneficiaries

🏷️ **Category (8% weight)**: Perishability factor

"Every saved kilogram of food nourishes a soul."`;
      
      return res.json({ response: priorityExplanation });
    }

    // Construct the full prompt
    const fullPrompt = `${trainingContext}
User Question: ${question}
Your Response:`;

    // Generate response
    console.log('Generating AI response...');
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    console.log('AI response generated successfully');
    
    // Check if this is a JSON response
    if (result.isJsonResponse) {
      res.json({ response: text, isJsonResponse: true });
    } else {
      res.json({ response: text });
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      response: error.response?.data
    });
    
    // Provide more specific error messages
    let errorMessage = 'Error communicating with AI assistant';
    if (error.message?.includes('API key')) {
      errorMessage = 'Invalid API key. Please check your Gemini API configuration.';
    } else if (error.message?.includes('quota')) {
      errorMessage = 'API quota exceeded. Please try again later.';
    } else if (error.message?.includes('network') || error.code === 'ECONNREFUSED') {
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.message?.includes('models')) {
      errorMessage = 'Model not found. The requested AI model is not available.';
    }
    
    res.status(500).json({
      message: errorMessage,
      error: error.message,
    });
  }
};

module.exports = { handleChat };