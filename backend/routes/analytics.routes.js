const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getDashboardStats,
  getSalesData
} = require('../controllers/analytics.controller');

// All routes require authentication
router.get('/dashboard', protect, getDashboardStats);
router.get('/sales', protect, getSalesData);

module.exports = router;
