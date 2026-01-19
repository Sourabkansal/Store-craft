const Order = require('../models/Order');
const Store = require('../models/Store');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// @desc    Create order (public - from storefront)
// @route   POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const { storeId, customer, shippingAddress, items, paymentMethod, couponCode } = req.body;

    const store = await Store.findById(storeId);
    if (!store || !store.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Store not found or inactive'
      });
    }

    // Calculate pricing
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) continue;

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images[0]?.url || ''
      });

      // Update inventory
      if (product.inventory.trackInventory) {
        product.inventory.quantity = Math.max(0, product.inventory.quantity - item.quantity);
        await product.save();
      }
    }

    // Apply coupon discount if provided
    let discount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
        store: store._id,
        isActive: true
      });

      if (coupon) {
        const validation = coupon.isValid(subtotal);
        if (validation.valid) {
          discount = coupon.calculateDiscount(subtotal);
          appliedCoupon = {
            code: coupon.code,
            discount: discount
          };
          
          // Increment coupon usage
          coupon.usedCount += 1;
          await coupon.save();
        }
      }
    }

    const shipping = subtotal >= store.settings.freeShippingAbove ? 0 : store.settings.shippingCharge;
    const tax = ((subtotal - discount) * store.settings.taxRate) / 100;
    const total = subtotal - discount + shipping + tax;

    const order = await Order.create({
      store: store._id,
      customer,
      shippingAddress,
      items: orderItems,
      pricing: { subtotal, discount, shipping, tax, total },
      payment: { method: paymentMethod || 'cod' },
      couponCode: appliedCoupon ? couponCode.toUpperCase().trim() : undefined
    });

    // Update store stats
    store.stats.totalOrders += 1;
    store.stats.totalRevenue += total;
    await store.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get orders for store owner
// @route   GET /api/orders
exports.getMyOrders = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const { page = 1, limit = 20, status } = req.query;

    const query = { store: store._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      orders,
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

// @desc    Get single order
// @route   GET /api/orders/:id
exports.getOrder = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    const order = await Order.findOne({ _id: req.params.id, store: store._id })
      .populate('items.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const store = await Store.findOne({ owner: req.user.id });

    const order = await Order.findOne({ _id: req.params.id, store: store._id });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.status = status;
    await order.save();

    res.json({
      success: true,
      message: 'Order status updated',
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Track order (public)
// @route   GET /api/orders/track/:orderNumber
exports.trackOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber })
      .select('orderNumber status customer.name items pricing createdAt');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
