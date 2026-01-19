const Order = require('../models/Order');
const Product = require('../models/Product');
const Store = require('../models/Store');

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Get date ranges
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    // Current month stats
    const currentMonthOrders = await Order.find({
      store: store._id,
      createdAt: { $gte: startOfMonth }
    });

    const currentRevenue = currentMonthOrders.reduce((sum, order) => sum + order.pricing.total, 0);
    const currentOrderCount = currentMonthOrders.length;

    // Last month stats
    const lastMonthOrders = await Order.find({
      store: store._id,
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }
    });

    const lastRevenue = lastMonthOrders.reduce((sum, order) => sum + order.pricing.total, 0);
    const lastOrderCount = lastMonthOrders.length;

    // Calculate growth
    const revenueGrowth = lastRevenue ? ((currentRevenue - lastRevenue) / lastRevenue * 100).toFixed(1) : 0;
    const orderGrowth = lastOrderCount ? ((currentOrderCount - lastOrderCount) / lastOrderCount * 100).toFixed(1) : 0;

    // Recent orders
    const recentOrders = await Order.find({ store: store._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber customer.name pricing.total status createdAt');

    // Top products
    const topProducts = await Product.find({ store: store._id, isActive: true })
      .sort({ 'stats.sales': -1 })
      .limit(5)
      .select('name price images stats.sales');

    // Calculate total products from actual DB count for accuracy
    const totalProductsCount = await Product.countDocuments({ store: store._id });

    res.json({
      success: true,
      stats: {
        totalRevenue: store.stats.totalRevenue || 0,
        totalOrders: store.stats.totalOrders || 0,
        totalProducts: totalProductsCount,
        totalViews: store.stats.totalViews || 0,
        currentMonthRevenue: currentRevenue,
        currentMonthOrders: currentOrderCount,
        revenueGrowth: parseFloat(revenueGrowth),
        orderGrowth: parseFloat(orderGrowth)
      },
      recentOrders,
      topProducts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get sales chart data
// @route   GET /api/analytics/sales
exports.getSalesData = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const { period = '7days' } = req.query;
    let startDate;

    switch (period) {
      case '30days':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90days':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }

    const orders = await Order.aggregate([
      {
        $match: {
          store: store._id,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$pricing.total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
