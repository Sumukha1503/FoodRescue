const User = require('../models/userModel');
const SurplusFood = require('../models/surplusFoodModel');

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    // Get user counts by role
    const donorCount = await User.countDocuments({ role: 'donor' });
    const ngoCount = await User.countDocuments({ role: 'ngo' });
    const volunteerCount = await User.countDocuments({ role: 'volunteer' });
    const totalUsers = donorCount + ngoCount + volunteerCount;

    // Get food listing statistics
    const totalListings = await SurplusFood.countDocuments();
    const availableListings = await SurplusFood.countDocuments({ status: 'available' });
    const claimedListings = await SurplusFood.countDocuments({ status: 'claimed' });
    const completedListings = await SurplusFood.countDocuments({ status: 'completed' });

    // Get recent users (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

    // Get recent listings (last 30 days)
    const recentListings = await SurplusFood.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

    // Calculate estimated meals saved (assuming average 10 meals per listing)
    const estimatedMeals = completedListings * 10;

    // Calculate waste prevented (assuming average 5kg per listing)
    const wastePrevented = completedListings * 5;

    res.json({
      users: {
        total: totalUsers,
        donors: donorCount,
        ngos: ngoCount,
        volunteers: volunteerCount,
        recentSignups: recentUsers,
      },
      listings: {
        total: totalListings,
        available: availableListings,
        claimed: claimedListings,
        completed: completedListings,
        recent: recentListings,
      },
      impact: {
        mealsSaved: estimatedMeals,
        wastePrevented: wastePrevented, // in kg
        activeDonors: donorCount,
      },
      growth: {
        newUsersThisMonth: recentUsers,
        newListingsThisMonth: recentListings,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Error fetching dashboard statistics', error: error.message });
  }
};

// @desc    Get AI insights
// @route   GET /api/admin/insights
// @access  Private (Admin only)
const getAIInsights = async (req, res) => {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');

    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not configured');
      return res.status(500).json({ 
        message: 'AI service is not configured. Please contact the administrator.',
        error: 'Missing API key'
      });
    }

    // Gather data for insights
    const totalUsers = await User.countDocuments();
    const totalListings = await SurplusFood.countDocuments();
    const availableListings = await SurplusFood.countDocuments({ status: 'available' });
    const completedListings = await SurplusFood.countDocuments({ status: 'completed' });
    const claimedListings = await SurplusFood.countDocuments({ status: 'claimed' });
    const donorCount = await User.countDocuments({ role: 'donor' });
    const ngoCount = await User.countDocuments({ role: 'ngo' });
    const volunteerCount = await User.countDocuments({ role: 'volunteer' });

    // Calculate rates (moved outside try block for fallback access)
    const completionRate = totalListings > 0 ? ((completedListings / totalListings) * 100).toFixed(1) : 0;
    const claimRate = totalListings > 0 ? (((claimedListings + completedListings) / totalListings) * 100).toFixed(1) : 0;

    console.log('Generating AI insights with data:', {
      totalUsers,
      totalListings,
      availableListings,
      completedListings,
      donorCount,
      ngoCount,
    });

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Use a compatible model (gemini-pro-latest is more reliable)
    const model = genAI.getGenerativeModel({ model: 'gemini-pro-latest' });

    const prompt = `As a data analyst for Food Rescue, a food recovery platform, analyze this data and provide 3-5 concise, actionable insights:
    
**Platform Statistics:**
- Total Users: ${totalUsers}
- Donors: ${donorCount}
- NGOs: ${ngoCount}
- Volunteers: ${volunteerCount}
- Total Food Listings: ${totalListings}
- Available Listings: ${availableListings}
- Claimed Listings: ${claimedListings}
- Completed Donations: ${completedListings}
- Completion Rate: ${completionRate}%
- Claim Rate: ${claimRate}%

**Instructions:**
1. Format each insight as a bullet point (use • or -)
2. Focus on trends, efficiency metrics, and actionable recommendations
3. Identify strengths and areas for improvement
4. Keep insights professional, data-driven, and concise
5. Provide specific suggestions to improve platform performance

Generate 3-5 insights now:`;

    console.log('Requesting AI insights...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const insights = response.text();

    console.log('AI insights generated successfully');
    res.json({ insights });
  } catch (error) {
    console.error('Error generating insights:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
    });
    
    // Variables are now accessible in catch block
    const totalUsers = await User.countDocuments();
    const totalListings = await SurplusFood.countDocuments();
    const completedListings = await SurplusFood.countDocuments({ status: 'completed' });
    const claimedListings = await SurplusFood.countDocuments({ status: 'claimed' });
    const completionRate = totalListings > 0 ? ((completedListings / totalListings) * 100).toFixed(1) : 0;
    const claimRate = totalListings > 0 ? (((claimedListings + completedListings) / totalListings) * 100).toFixed(1) : 0;
    
    // Provide fallback response when AI is not available
    const fallbackInsights = `• Platform is operational with ${totalUsers} users and ${totalListings} food listings
• Completion rate is at ${completionRate}%, indicating good platform engagement
• Claim rate of ${claimRate}% shows active participation from NGOs
• Consider reaching out to more donors to increase food listings
• Encourage more NGOs to join the platform to improve distribution`;
    
    res.status(200).json({ 
      insights: fallbackInsights,
      message: 'AI service temporarily unavailable. Showing fallback insights based on platform data.'
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAIInsights,
  getAllUsers,
};