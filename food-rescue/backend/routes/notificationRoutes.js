const express = require('express');
const { 
  notifyAllUsers, 
  notifyUserSegment, 
  notifySpecificUsers 
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Notification routes (admin only)
router.route('/all').post(protect, notifyAllUsers);
router.route('/segment').post(protect, notifyUserSegment);
router.route('/users').post(protect, notifySpecificUsers);

module.exports = router;