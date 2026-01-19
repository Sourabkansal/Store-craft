// Subscription Plans
const PLANS = {
  FREE: {
    id: 'free',
    name: 'Free',
    price: 0,
    maxProducts: 10,
    maxOrders: 50,
    features: ['Basic store', '10 products', '50 orders/month', 'Email support']
  },
  STARTER: {
    id: 'starter',
    name: 'Starter',
    price: 299,
    maxProducts: 100,
    maxOrders: 500,
    features: ['Custom domain', '100 products', '500 orders/month', 'Analytics', 'Priority support']
  },
  PROFESSIONAL: {
    id: 'professional',
    name: 'Professional',
    price: 799,
    maxProducts: -1, // Unlimited
    maxOrders: -1,   // Unlimited
    features: ['Everything in Starter', 'Unlimited products', 'Unlimited orders', 'Advanced analytics', 'API access', '24/7 support']
  }
};

// Order Status
const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
};

// Payment Status
const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

// Store Templates
const STORE_TEMPLATES = [
  { id: 'minimal', name: 'Minimal', description: 'Clean and simple design' },
  { id: 'modern', name: 'Modern', description: 'Contemporary look with bold elements' },
  { id: 'classic', name: 'Classic', description: 'Traditional and elegant design' },
  { id: 'boutique', name: 'Boutique', description: 'Perfect for fashion and lifestyle' },
  { id: 'tech', name: 'Tech', description: 'Great for electronics and gadgets' },
  { id: 'organic', name: 'Organic', description: 'Natural and earthy feel' }
];

module.exports = {
  PLANS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  STORE_TEMPLATES
};
