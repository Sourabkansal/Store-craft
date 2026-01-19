const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createOrder,
  getMyOrders,
  getOrder,
  updateOrderStatus,
  trackOrder
} = require('../controllers/order.controller');

// Validation rules
const orderValidation = [
  body('storeId').notEmpty().withMessage('Store ID is required'),
  body('customer.name').notEmpty().withMessage('Customer name is required'),
  body('customer.email').isEmail().withMessage('Valid email is required'),
  body('customer.phone').notEmpty().withMessage('Phone is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required')
];

// Public routes
router.post('/', orderValidation, validate, createOrder);
router.get('/track/:orderNumber', trackOrder);

// Protected routes
router.get('/', protect, getMyOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
