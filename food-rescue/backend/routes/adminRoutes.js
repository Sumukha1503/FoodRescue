const express = require('express');
const { getDashboardStats, getAIInsights, getAllUsers } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin middleware to check if user is admin
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin only.' });
  }
};

router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/insights', protect, adminOnly, getAIInsights);
router.get('/users', protect, adminOnly, getAllUsers);

module.exports = router;
