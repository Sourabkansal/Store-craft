const Coupon = require('../models/Coupon');
const Store = require('../models/Store');

// @desc    Get all coupons for a store
// @route   GET /api/coupons
exports.getCoupons = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const coupons = await Coupon.find({ store: store._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      coupons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single coupon
// @route   GET /api/coupons/:id
exports.getCoupon = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const coupon = await Coupon.findOne({ 
      _id: req.params.id, 
      store: store._id 
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    res.json({
      success: true,
      coupon
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new coupon
// @route   POST /api/coupons
exports.createCoupon = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Check if coupon code already exists for this store
    const existingCoupon = await Coupon.findOne({
      store: store._id,
      code: req.body.code.toUpperCase().trim()
    });

    if (existingCoupon) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code already exists for this store'
      });
    }

    const coupon = await Coupon.create({
      ...req.body,
      store: store._id
    });

    res.status(201).json({
      success: true,
      coupon
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update coupon
// @route   PUT /api/coupons/:id
exports.updateCoupon = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    let coupon = await Coupon.findOne({ 
      _id: req.params.id, 
      store: store._id 
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    // Check if new code already exists (if code is being changed)
    if (req.body.code && req.body.code.toUpperCase().trim() !== coupon.code) {
      const existingCoupon = await Coupon.findOne({
        store: store._id,
        code: req.body.code.toUpperCase().trim(),
        _id: { $ne: req.params.id }
      });

      if (existingCoupon) {
        return res.status(400).json({
          success: false,
          message: 'Coupon code already exists for this store'
        });
      }
    }

    coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      coupon
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
exports.deleteCoupon = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const coupon = await Coupon.findOne({ 
      _id: req.params.id, 
      store: store._id 
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    await Coupon.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Coupon deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Validate coupon code (public endpoint for storefront)
// @route   POST /api/coupons/validate
exports.validateCoupon = async (req, res) => {
  try {
    const { code, storeId, totalAmount } = req.body;

    if (!code || !storeId || !totalAmount) {
      return res.status(400).json({
        success: false,
        message: 'Code, storeId, and totalAmount are required'
      });
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase().trim(),
      store: storeId,
      isActive: true
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Invalid coupon code'
      });
    }

    const validation = coupon.isValid(totalAmount);
    
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    const discount = coupon.calculateDiscount(totalAmount);

    res.json({
      success: true,
      coupon: {
        _id: coupon._id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        description: coupon.description
      },
      discount,
      message: `Coupon applied! You saved ₹${discount}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
