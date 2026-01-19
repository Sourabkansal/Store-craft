const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getUsers,
  getUser,
  getSubscription,
  updateSubscription
} = require('../controllers/user.controller');

// User routes
router.get('/subscription', protect, getSubscription);
router.put('/subscription', protect, updateSubscription);

// Admin routes
router.get('/', protect, adminOnly, getUsers);
router.get('/:id', protect, adminOnly, getUser);

module.exports = router;
