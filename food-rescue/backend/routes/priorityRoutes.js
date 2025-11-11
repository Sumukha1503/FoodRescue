const express = require('express');
const router = express.Router();
const { 
  getPrioritizedDonations, 
  getDonationPriority, 
  getOptimizedRoutes, 
  processNewListingForPriority 
} = require('../controllers/priorityController');
const { protect } = require('../middleware/authMiddleware');

// GET /api/priority/donations - Get prioritized donations list
router.route('/donations').get(protect, getPrioritizedDonations);

// GET /api/priority/routes - Get optimized delivery routes
router.route('/routes').get(protect, getOptimizedRoutes);

// GET /api/priority/donation/:id - Get priority for a specific donation
router.route('/donation/:id').get(protect, getDonationPriority);

router.post('/process-listing/:id', protect, processNewListingForPriority);

module.exports = router;