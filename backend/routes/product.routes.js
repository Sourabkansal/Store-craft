const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createProduct,
  getMyProducts,
  getStoreProducts,
  getProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/product.controller');

// Validation rules
const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('price').isNumeric().withMessage('Price must be a number')
];

// Protected routes (require authentication)
router.post('/', protect, productValidation, validate, createProduct);
router.get('/', protect, getMyProducts);
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);

// Public routes
router.get('/store/:slug', getStoreProducts);
router.get('/:id', getProduct);

module.exports = router;
