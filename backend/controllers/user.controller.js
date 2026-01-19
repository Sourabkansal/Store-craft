const User = require('../models/User');

// @desc    Get all users (admin)
// @route   GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const users = await User.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('-password');

    const total = await User.countDocuments();

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user by ID (admin)
// @route   GET /api/users/:id
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get subscription
// @route   GET /api/users/subscription
exports.getSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('subscription');
    
    res.json({
      success: true,
      subscription: user.subscription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update subscription
// @route   PUT /api/users/subscription
exports.updateSubscription = async (req, res) => {
  try {
    const { plan } = req.body;

    if (!['free', 'starter', 'professional'].includes(plan)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        'subscription.plan': plan,
        'subscription.startDate': new Date(),
        'subscription.isActive': true
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Subscription updated',
      subscription: user.subscription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
