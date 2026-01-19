// App Constants
export const APP_NAME = "StoreCraft";
export const APP_TAGLINE = "Launch your store in minutes";

// API Base URL (will be set in backend)
export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Subscription Plans (synced with backend)
export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    priceLabel: "Free",
    features: [
      "Basic store",
      "Up to 10 products",
      "50 orders/month",
      "Email support"
    ],
    recommended: false
  },
  {
    id: "starter",
    name: "Starter",
    price: 299,
    priceLabel: "₹299/month",
    features: [
      "Custom domain",
      "Up to 100 products",
      "500 orders/month",
      "Analytics",
      "Priority support"
    ],
    recommended: false
  },
  {
    id: "professional",
    name: "Professional",
    price: 799,
    priceLabel: "₹799/month",
    features: [
      "Everything in Starter",
      "Unlimited products",
      "Unlimited orders",
      "Advanced analytics",
      "API access",
      "24/7 support"
    ],
    recommended: true
  }
];

// Store Categories
export const STORE_CATEGORIES = [
  "Fashion & Clothing",
  "Electronics",
  "Home & Kitchen",
  "Beauty & Personal Care",
  "Food & Beverages",
  "Health & Wellness",
  "Sports & Fitness",
  "Books & Stationery",
  "Toys & Games",
  "Jewelry & Accessories",
  "Art & Crafts",
  "Other"
];

// Navigation Links
export const NAV_LINKS = [
  { name: "Features", href: "#features" },
  { name: "Pricing", href: "#pricing" },
  { name: "How It Works", href: "#how-it-works" },
  { name: "Contact", href: "#contact" }
];

// Dashboard Sidebar Links
export const DASHBOARD_LINKS = [
  { name: "Overview", path: "/dashboard", icon: "LayoutDashboard" },
  { name: "My Store", path: "/dashboard/store", icon: "Store" },
  { name: "Products", path: "/dashboard/products", icon: "Package" },
  { name: "Orders", path: "/dashboard/orders", icon: "ShoppingCart" },
  { name: "Analytics", path: "/dashboard/analytics", icon: "BarChart3" },
  { name: "Subscription", path: "/dashboard/subscription", icon: "CreditCard" },
  { name: "Settings", path: "/dashboard/settings", icon: "Settings" }
];

