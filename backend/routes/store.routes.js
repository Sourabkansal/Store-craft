const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createStore,
  getMyStore,
  getStoreBySlug,
  updateStore,
  deleteStore
} = require('../controllers/store.controller');

// Validation rules
const storeValidation = [
  body('name').trim().notEmpty().withMessage('Store name is required')
];

// Protected routes (require authentication)
router.post('/', protect, storeValidation, validate, createStore);
router.get('/my-store', protect, getMyStore);
router.put('/:id', protect, updateStore);
router.delete('/:id', protect, deleteStore);

// Public route
router.get('/:slug', getStoreBySlug);

module.exports = router;
