const express = require('express');
const { checkFraud, predictWaste } = require('../controllers/fraudController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Fraud detection routes
router.route('/check').post(protect, checkFraud);
router.route('/waste').post(protect, predictWaste);

module.exports = router;