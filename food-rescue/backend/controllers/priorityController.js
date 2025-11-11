const asyncHandler = require('express-async-handler');
const SurplusFood = require('../models/surplusFoodModel');
const { 
  prioritizeDonations, 
  optimizeDeliveryRoutes,
  calculatePriorityScore,
  getPriorityLevel,
  calculateCurrentQuality,
  getTimeToUnsafe,
  getTimeUntilExpiry
} = require('../utils/priorityAlgorithm');

// @desc    Get prioritized donations list
// @route   GET /api/priority/donations
// @access  Private (NGO, Volunteer)
exports.getPrioritizedDonations = asyncHandler(async (req, res) => {
  console.log('Entering getPrioritizedDonations function.');
  try {
    const donations = await SurplusFood.find({});

    console.log(`Found ${donations.length} donations from database.`);

    const transformedDonations = donations.map(donation => ({
      id: donation._id,
      donor: donation.user, // Assuming 'user' in SurplusFood model maps to 'donor' in algorithm
      category: donation.category,
      quantity: donation.quantity,
      pickupWindowStart: donation.pickupWindowStart,
      pickupWindowEnd: donation.pickupWindowEnd,
      location: donation.location,
      perishability: donation.perishability, // This field doesn't exist in schema, will be undefined
      allergens: donation.allergens,
      expiryDate: donation.expiryDate,
      createdAt: donation.createdAt,
      storageCondition: donation.storageCondition,
      urgency: donation.urgency,
    }));

    console.log('Transformed donations for prioritization.');

    const prioritizedDonations = prioritizeDonations(transformedDonations);

    console.log(`Returning ${prioritizedDonations.length} prioritized donations.`);

    res.status(200).json(prioritizedDonations);
  } catch (error) {
    console.error('Error in getPrioritizedDonations:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @desc    Get optimized delivery routes
// @route   GET /api/priority/routes
// @access  Private (NGO, Volunteer)
exports.getOptimizedRoutes = async (req, res) => {
  console.log('Entering getOptimizedRoutes function.');
  try {
    const { status = 'available,claimed', limit = 50 } = req.query;
    console.log(`Fetching donations with status: ${status} and limit: ${limit}`);

    // Fetch available/claimed donations
    const donations = await SurplusFood.find({
      status: { $in: status.split(',') }
    })
    .populate('donor', 'name organization phone')
    .limit(parseInt(limit))
    .lean();

    if (donations.length === 0) {
      console.log('No donations available for routing.');
      return res.json({
        success: true,
        message: 'No donations available for routing',
        data: []
      });
    }

    console.log(`Found ${donations.length} donations for routing.`);

    // Transform quantity for backward compatibility
    const transformedDonations = donations.map(donation => {
      if (typeof donation.quantity === 'string') {
        // Old format - convert to new format
        return {
          ...donation,
          quantity: {
            value: parseFloat(donation.quantity) || 0,
            unit: 'pieces'
          }
        };
      }
      return donation;
    });

    console.log('Applying route optimization algorithm.');
    // Apply route optimization algorithm
    const routes = optimizeDeliveryRoutes(transformedDonations);

    console.log(`Generated ${routes.length} optimized routes.`);

    res.json({
      success: true,
      count: routes.length,
      data: routes
    });
  } catch (error) {
    console.error('Error optimizing delivery routes:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while optimizing delivery routes',
      error: error.message
    });
  }
};

// @desc    Get priority score for a specific donation
// @route   GET /api/priority/donation/:id
// @access  Private (NGO, Volunteer)
exports.getDonationPriority = async (req, res) => {
  console.log('Entering getDonationPriority function.');
  try {
    const { id } = req.params;
    console.log(`Fetching priority for donation ID: ${id}`);

    // Fetch the specific donation
    const donation = await SurplusFood.findById(id)
      .populate('donor', 'name organization phone')
      .lean();

    if (!donation) {
      console.log(`Donation with ID ${id} not found.`);
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    console.log('Transforming donation for priority calculation.');
    // Transform quantity for backward compatibility
    const transformedDonation = typeof donation.quantity === 'string' ? {
      ...donation,
      quantity: {
        value: parseFloat(donation.quantity) || 0,
        unit: 'pieces'
      }
    } : donation;

    console.log('Calculating priority score for single donation.');
    // Calculate priority for this donation
    const priorityScore = calculatePriorityScore(transformedDonation);
    const priorityLevel = getPriorityLevel(priorityScore);
    const currentQuality = calculateCurrentQuality(transformedDonation);
    const timeToUnsafe = getTimeToUnsafe(transformedDonation);
    const hoursUntilExpiry = getTimeUntilExpiry(transformedDonation.expiryDate);

    console.log(`Donation ${id}: Priority Score: ${priorityScore.toFixed(2)}, Level: ${priorityLevel}`);

    res.json({
      success: true,
      data: {
        ...transformedDonation,
        priorityScore,
        priorityLevel,
        currentQuality: Math.round(currentQuality),
        timeToUnsafe,
        hoursUntilExpiry: Math.round(hoursUntilExpiry * 10) / 10,
        scoreBreakdown: {
          quality: calculateQualityScore(transformedDonation),
          urgency: calculateUrgencyScore(transformedDonation),
          distance: calculateDistanceScore(transformedDonation),
          impact: calculateImpactScore(transformedDonation),
          category: calculateCategoryScore(transformedDonation)
        }
      }
    });
  } catch (error) {
    console.error('Error calculating donation priority:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while calculating donation priority',
      error: error.message
    });
  }
};

exports.processNewListingForPriority = asyncHandler(async (req, res) => {
  console.log('Entering processNewListingForPriority function.');
  const { id } = req.params;
  console.log(`Processing new listing for priority, ID: ${id}`);

  try {
    const donation = await SurplusFood.findById(id);

    if (!donation) {
      console.log(`Donation with ID ${id} not found.`);
      return res.status(404).json({ message: 'Donation not found' });
    }

    console.log('Transforming new listing for priority algorithm.');
    // Transform donation for priority algorithm
    const transformedDonation = {
      id: donation._id,
      donor: donation.donor,
      category: donation.category,
      quantity: donation.quantity,
      pickupWindowStart: donation.pickupWindowStart,
      pickupWindowEnd: donation.pickupWindowEnd,
      location: donation.location,
      perishability: donation.perishability,
      allergens: donation.allergens,
    };

    console.log('Calculating priority for new listing.');
    const prioritized = prioritizeDonations([transformedDonation]);
    const { priorityScore, priorityLevel } = prioritized[0];

    // Update the donation with priority score and level
    donation.priorityScore = priorityScore;
    donation.priorityLevel = priorityLevel;
    await donation.save();

    console.log(`New listing ${id} prioritized. Score: ${priorityScore.toFixed(2)}, Level: ${priorityLevel}`);

    res.status(200).json({ message: 'Donation prioritized successfully', donation });
  } catch (error) {
    console.error(`Error processing listing ${id} for priority:`, error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});