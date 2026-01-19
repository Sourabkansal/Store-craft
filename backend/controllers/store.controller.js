const Store = require('../models/Store');

// @desc    Create a store
// @route   POST /api/stores
exports.createStore = async (req, res) => {
  try {
    // Check if user already has a store
    const existingStore = await Store.findOne({ owner: req.user.id });
    if (existingStore) {
      return res.status(400).json({
        success: false,
        message: 'You already have a store'
      });
    }

    const storeData = {
      ...req.body,
      owner: req.user.id
    };

    const store = await Store.create(storeData);

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      store
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user's store
// @route   GET /api/stores/my-store
exports.getMyStore = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    res.json({
      success: true,
      store
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get store by slug (public)
// @route   GET /api/stores/:slug
exports.getStoreBySlug = async (req, res) => {
  try {
    const store = await Store.findOne({ 
      slug: req.params.slug,
      isActive: true 
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Increment views
    store.stats.totalViews += 1;
    await store.save();

    res.json({
      success: true,
      store
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update store
// @route   PUT /api/stores/:id
exports.updateStore = async (req, res) => {
  try {
    let store = await Store.findOne({ _id: req.params.id, owner: req.user.id });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    store = await Store.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Store updated successfully',
      store
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete store
// @route   DELETE /api/stores/:id
exports.deleteStore = async (req, res) => {
  try {
    const store = await Store.findOne({ _id: req.params.id, owner: req.user.id });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    await store.deleteOne();

    res.json({
      success: true,
      message: 'Store deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
