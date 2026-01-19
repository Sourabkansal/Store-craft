const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon
} = require('../controllers/coupon.controller');

// Public route for validating coupons (used in storefront)
router.post('/validate', validateCoupon);

// All other routes require authentication
router.get('/', protect, getCoupons);
router.get('/:id', protect, getCoupon);
router.post('/', protect, createCoupon);
router.put('/:id', protect, updateCoupon);
router.delete('/:id', protect, deleteCoupon);

module.exports = router;
