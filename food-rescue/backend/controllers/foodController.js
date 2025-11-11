const asyncHandler = require('express-async-handler');
const SurplusFood = require('../models/surplusFoodModel');

// @desc    Get all surplus food listings
// @route   GET /api/food
// @access  Public
const getSurplusFood = async (req, res) => {
  try {
    const foodListings = await SurplusFood.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    // Transform quantity for backward compatibility
    const transformedListings = foodListings.map(listing => {
      if (typeof listing.quantity === 'string') {
        // Old format - convert to new format
        return {
          ...listing.toObject(),
          quantity: {
            value: parseFloat(listing.quantity) || 0,
            unit: 'pieces'
          }
        };
      }
      return listing.toObject();
    });

    res.json(transformedListings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create surplus food listing
// @route   POST /api/food
// @access  Private
const listSurplusFood = asyncHandler(async (req, res) => {
  try {
    const { title, description, quantity, category, expiryDate, storageCondition, 
            urgency, distance, is_edible, location, pickupTime, pickupWindow } = req.body;

    // Validate required fields
    if (!title || !description || !quantity || !category || !expiryDate || !location || !pickupTime) {
      res.status(400);
      throw new Error('Please enter all required fields.');
    }

    // Validate location has required fields
    if (!location.latitude || !location.longitude) {
      res.status(400);
      throw new Error('Location latitude and longitude are required.');
    }

    const foodListing = await SurplusFood.create({
      user: req.user._id,
      title,
      description,
      quantity,
      category,
      expiryDate: new Date(expiryDate),
      storageCondition,
      urgency,
      distance,
      is_edible: is_edible !== undefined ? is_edible : true,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address || ''
      },
      pickupTime: new Date(pickupTime),
      pickupWindow: pickupWindow ? {
        start: pickupWindow.start ? new Date(pickupWindow.start) : undefined,
        end: pickupWindow.end ? new Date(pickupWindow.end) : undefined
      } : undefined,
      status: 'available',
    });

    const populatedListing = await SurplusFood.findById(foodListing._id).populate(
      'user',
      'name email'
    );

    res.status(201).json(populatedListing);
  } catch (error) {
    console.error("Error in listSurplusFood:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

// @desc    Update food listing status
// @route   PUT /api/food/:id
// @access  Private
const updateFoodStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const foodListing = await SurplusFood.findById(req.params.id);

    if (!foodListing) {
      return res.status(404).json({ message: 'Food listing not found' });
    }

    foodListing.status = status || foodListing.status;
    const updatedListing = await foodListing.save();

    res.json(updatedListing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get location details with map preview
// @route   POST /api/food/location-preview
// @access  Private
const getLocationPreview = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ 
        message: 'Latitude and longitude are required' 
      });
    }

    // Generate Geoapify static map URL
    // Note: In production, you would use your actual Geoapify API key
    const mapPreviewUrl = `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=600&height=400&center=lonlat:${longitude},${latitude}&zoom=15&marker=lonlat:${longitude},${latitude};type:material;color:%23ff3423;icontype:awesome&apiKey=${process.env.GEOAPIFY_API_KEY || 'YOUR_API_KEY'}`;

    res.json({
      location: {
        latitude,
        longitude
      },
      map_preview_url: mapPreviewUrl
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSurplusFood,
  listSurplusFood,
  updateFoodStatus,
  getLocationPreview
};