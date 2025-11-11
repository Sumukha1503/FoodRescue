const express = require('express');
const {
  getSurplusFood,
  listSurplusFood,
  updateFoodStatus,
  getLocationPreview
} = require('../controllers/foodController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(getSurplusFood).post(protect, listSurplusFood);
router.route('/:id').put(protect, updateFoodStatus);
router.route('/location-preview').post(getLocationPreview);

module.exports = router;