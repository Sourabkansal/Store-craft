import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
  Plus,
  Minus,
  X,
  Send,
  Store,
  MessageCircle,
  Monitor,
  Smartphone,
  ArrowLeft,
  ExternalLink,
  Star,
  Package,
  Instagram,
  Facebook,
  Sparkles,
  Heart,
  ShoppingCart,
  Search,
  Filter,
  Grid,
  List,
  ChevronDown,
  Trash2,
  Check,
  Tag
} from "lucide-react";
import { Button } from "../../components/common";
import { storeAPI, productAPI, orderAPI, couponAPI } from "../../utils/api";
import "./Storefront.css";

const Storefront = () => {
  const { storeSlug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreviewMode = searchParams.get('preview') === 'true';
  
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState("desktop");
  const [orderForm, setOrderForm] = useState({
    name: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: ""
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [addedToCartId, setAddedToCartId] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  useEffect(() => {
    fetchStore();
  }, [storeSlug]);

  const fetchStore = async () => {
    try {
      setLoading(true);
      setError(null);
      const storeRes = await storeAPI.getStoreBySlug(storeSlug);
      setStore(storeRes.data.store);
      const productsRes = await productAPI.getStoreProducts(storeSlug);
      setProducts(productsRes.data.products || []);
    } catch (err) {
      console.error("Error fetching store:", err);
      setError("Store not found");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find((item) => item._id === product._id);
    if (existing) {
      setCart(
        cart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    
    // Show feedback animation
    setAddedToCartId(product._id);
    setTimeout(() => setAddedToCartId(null), 1500);
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item._id !== productId));
  };

  const getCartItemQuantity = (productId) => {
    const item = cart.find((item) => item._id === productId);
    return item ? item.quantity : 0;
  };

  const updateQuantity = (productId, change) => {
    setCart(
      cart
        .map((item) =>
          item._id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + change) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const getCartSubtotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartTotal = () => {
    const subtotal = getCartSubtotal();
    return Math.max(0, subtotal - discount);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code");
      return;
    }

    if (!store) return;

    setValidatingCoupon(true);
    setCouponError("");

    try {
      const subtotal = getCartSubtotal();
      const response = await couponAPI.validateCoupon(couponCode.trim(), store._id, subtotal);
      
      setAppliedCoupon(response.data.coupon);
      setDiscount(response.data.discount);
      setCouponCode(response.data.coupon.code); // Update to uppercase version
    } catch (err) {
      setCouponError(err.response?.data?.message || "Invalid coupon code");
      setAppliedCoupon(null);
      setDiscount(0);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    setDiscount(0);
    setCouponError("");
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    
    // Prevent double submission
    if (orderSubmitting) return;
    
    setOrderSubmitting(true);

    try {
      const orderData = {
        storeId: store._id,
        customer: {
          name: orderForm.name,
          email: orderForm.email,
          phone: orderForm.phone
        },
        shippingAddress: {
          street: orderForm.street,
          city: orderForm.city,
          state: orderForm.state,
          pincode: orderForm.pincode
        },
        items: cart.map((item) => ({
          productId: item._id,
          quantity: item.quantity
        })),
        paymentMethod: "cod",
        couponCode: appliedCoupon ? couponCode : undefined
      };

      const response = await orderAPI.createOrder(orderData);

      let message = `🛒 *New Order - ${response.data.order.orderNumber}*\n\n`;
    message += `*Customer:* ${orderForm.name}\n`;
    message += `*Phone:* ${orderForm.phone}\n`;
      message += `*Address:* ${orderForm.street}, ${orderForm.city}, ${orderForm.state} - ${orderForm.pincode}\n\n`;
    message += `*Items:*\n`;
    
    cart.forEach((item) => {
      message += `• ${item.name} x ${item.quantity} = ₹${item.price * item.quantity}\n`;
    });
    
    const subtotal = getCartSubtotal();
    if (discount > 0) {
      message += `\n*Discount:* -₹${discount}`;
    }
    message += `\n*Total:* ₹${getCartTotal()}`;
    
      if (store.contact?.phone || store.contact?.whatsapp) {
        const phone = store.contact?.whatsapp || store.contact?.phone;
        const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
      }

      alert(`Order placed successfully! Order Number: ${response.data.order.orderNumber}`);
    setCart([]);
    setShowCart(false);
    setShowOrderForm(false);
      setOrderForm({ name: "", email: "", phone: "", street: "", city: "", state: "", pincode: "" });
      setCouponCode("");
      setAppliedCoupon(null);
      setDiscount(0);
      setCouponError("");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setOrderSubmitting(false);
    }
  };

  // Get theme styles based on template
  const getThemeStyles = () => {
    const theme = store?.theme || {};
    return {
      '--store-primary': theme.primaryColor || '#1e40af',
      '--store-secondary': theme.secondaryColor || '#3b82f6',
      '--store-bg': theme.backgroundColor || '#ffffff',
      '--store-text': theme.textColor || '#0f172a',
      '--store-gradient': `linear-gradient(135deg, ${theme.primaryColor || '#1e40af'} 0%, ${theme.secondaryColor || '#3b82f6'} 100%)`
    };
  };

  if (loading) {
    return (
      <div className="storefront-loading">
        <div className="loading-spinner"></div>
        <p>Loading store...</p>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="storefront-error">
        <div className="error-icon">
          <Store size={36} />
        </div>
        <h1>Store Not Found</h1>
        <p>The store you're looking for doesn't exist or has been removed.</p>
        <Link to="/" className="back-link">
          <ArrowLeft size={18} />
          Go to Homepage
        </Link>
      </div>
    );
  }

  const template = store.template || 'modern';

  // Get unique categories from products
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  // Filter products based on search and category
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Render the storefront content inline (not as a nested component to avoid remounting)
  const storefrontContent = (
    <div className={`storefront template-${template}`} style={getThemeStyles()}>
      {/* Header Section */}
      <header className="sf-header">
        {/* Banner - Only show if store has a banner image */}
        {store.banner && (
          <div className="sf-banner">
            <img src={store.banner} alt="Store banner" />
          </div>
        )}

        {/* Store Info Card */}
        <div className="sf-store-card">
          <div className="sf-store-card-inner">
            <div className="sf-store-info">
          {store.logo ? (
                <img src={store.logo} alt={store.name} className="sf-store-logo" />
          ) : (
                <div className="sf-logo-placeholder">
                  <Store size={28} />
            </div>
          )}
              <div className="sf-store-details">
                <h1 className="sf-store-name">{store.name}</h1>
                <div className="sf-store-meta">
            {store.category && (
                    <span className="sf-category">
                      <Package size={14} />
                      {store.category}
                    </span>
            )}
                  <span className="sf-rating">
                    <Star size={14} fill="currentColor" />
                    <span>4.8</span>
                    <span className="sf-rating-count">(125)</span>
                  </span>
                </div>
          </div>
        </div>

            {/* Store Description */}
            {store.description && (
              <p className="sf-store-desc">{store.description}</p>
            )}

            {/* Contact Buttons */}
            <div className="sf-contact-actions">
              {(store.contact?.whatsapp || store.contact?.phone) && (
          <a
                  href={`https://wa.me/${(store.contact?.whatsapp || store.contact?.phone).replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
                  className="sf-contact-btn sf-whatsapp"
          >
            <MessageCircle size={18} />
            <span>WhatsApp</span>
          </a>
        )}
              {store.contact?.phone && (
                <a href={`tel:${store.contact.phone}`} className="sf-contact-btn">
                  <Phone size={18} />
                  <span>Call</span>
          </a>
        )}
      </div>
          </div>
        </div>
      </header>

      {/* Products Section */}
      <main className="sf-main">
        {/* Search & Filter Bar */}
        <div className="sf-search-filter">
          <div className="sf-search-box">
            <Search size={18} className="sf-search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="sf-search-input"
            />
            {searchQuery && (
              <button 
                className="sf-search-clear"
                onClick={() => setSearchQuery("")}
              >
                <X size={16} />
              </button>
            )}
          </div>
          
          {categories.length > 0 && (
            <div className="sf-filter-wrapper">
              <button 
                className={`sf-filter-btn ${showFilters ? 'active' : ''}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter size={16} />
                <span>Filter</span>
                <ChevronDown size={14} className={showFilters ? 'rotated' : ''} />
              </button>
            </div>
          )}
        </div>

        {/* Category Pills */}
        {(showFilters || categories.length > 0) && (
          <div className="sf-categories">
            <button
              className={`sf-category-pill ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                className={`sf-category-pill ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Section Header */}
        <div className="sf-section-header">
          <h2 className="sf-section-title">
            {searchQuery ? `Results for "${searchQuery}"` : (
              <>
                {template === 'modern' && "🔥 Hot Products"}
                {template === 'minimal' && "Featured Products"}
                {template === 'dark' && "Popular Products"}
                {template === 'organic' && "🌿 Natural Selection"}
                {template === 'boutique' && "✨ Curated Collection"}
                {!['modern', 'minimal', 'dark', 'organic', 'boutique'].includes(template) && "Our Products"}
              </>
            )}
          </h2>
          <span className="sf-product-count">{filteredProducts.length} items</span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="sf-empty">
            <ShoppingBag size={48} />
            {searchQuery || selectedCategory !== 'all' ? (
              <>
                <p>No products found</p>
                <button 
                  className="sf-clear-filters"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                >
                  Clear filters
                </button>
              </>
            ) : (
            <p>No products available yet</p>
            )}
          </div>
        ) : (
          <div className="sf-products-grid">
            {filteredProducts.map((product) => {
              const quantity = getCartItemQuantity(product._id);
              const isJustAdded = addedToCartId === product._id;
              
              return (
                <div key={product._id} className={`sf-product-card ${isJustAdded ? 'just-added' : ''}`}>
                  <div className="sf-product-image">
                    {product.images && product.images[0]?.url ? (
                      <img src={product.images[0].url} alt={product.name} />
                  ) : (
                      <div className="sf-image-placeholder">
                      <ShoppingBag size={32} />
                    </div>
                  )}
                    {product.comparePrice && product.comparePrice > product.price && (
                      <span className="sf-discount-badge">
                        -{Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}%
                      </span>
                    )}
                    {quantity > 0 && (
                      <span className="sf-cart-quantity-badge">{quantity}</span>
                    )}
                    {isJustAdded && (
                      <div className="sf-added-feedback">
                        <Check size={20} />
                        <span>Added!</span>
                      </div>
                  )}
                </div>
                  <div className="sf-product-details">
                    <h3 className="sf-product-name">{product.name}</h3>
                  {product.description && (
                      <p className="sf-product-desc">{product.description}</p>
                  )}
                    <div className="sf-product-footer">
                      <div className="sf-pricing">
                        <span className="sf-price">₹{product.price}</span>
                        {product.comparePrice && product.comparePrice > product.price && (
                          <span className="sf-compare-price">₹{product.comparePrice}</span>
                      )}
                    </div>
                      {quantity > 0 ? (
                        <div className="sf-quantity-inline">
                          <button 
                            className="sf-qty-btn"
                            onClick={() => updateQuantity(product._id, -1)}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="sf-qty-value">{quantity}</span>
                      <button
                            className="sf-qty-btn"
                        onClick={() => addToCart(product)}
                      >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button className="sf-add-btn" onClick={() => addToCart(product)}>
                          <Plus size={14} />
                          <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Floating Cart */}
      {cart.length > 0 && (
        <button className="sf-floating-cart" onClick={() => setShowCart(true)}>
          <ShoppingCart size={22} />
          <span className="sf-cart-badge">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          <span className="sf-cart-total">₹{getCartSubtotal().toLocaleString()}</span>
        </button>
      )}

      {/* Cart Drawer - Invoice Style */}
      {showCart && (
        <div className="sf-cart-overlay" onClick={() => setShowCart(false)}>
          <div className="sf-cart-drawer invoice-style" onClick={(e) => e.stopPropagation()}>
            {/* Simple Cart Header */}
            <div className="invoice-header-simple">
              <h2>Your Cart</h2>
              <button className="sf-close-btn" onClick={() => setShowCart(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Invoice Items */}
            <div className="invoice-body">
              {cart.length === 0 ? (
                <div className="sf-cart-empty">
                  <ShoppingCart size={48} />
                  <p>Your cart is empty</p>
                </div>
              ) : (
                <>
                  {/* Table Header */}
                  <div className="invoice-table-header">
                    <span className="col-product">Product</span>
                    <span className="col-qty">Qty</span>
                    <span className="col-price">Price</span>
                    <span className="col-total">Total</span>
                  </div>

                  {/* Table Items */}
                  <div className="invoice-items">
                    {cart.map((item, index) => (
                      <div key={item._id} className="invoice-item">
                        <div className="col-product">
                          <span className="item-number">{String(index + 1).padStart(2, '0')}</span>
                          <div className="invoice-item-image">
                            {item.images && item.images[0]?.url ? (
                              <img src={item.images[0].url} alt={item.name} />
                            ) : (
                              <div className="invoice-item-placeholder">
                                <ShoppingBag size={16} />
                              </div>
                            )}
                          </div>
                          <div className="invoice-item-details">
                    <h4>{item.name}</h4>
                            <div className="mobile-price-info">
                              <span className="mobile-unit-price">₹{item.price.toLocaleString()} × {item.quantity}</span>
                              <span className="mobile-line-total">₹{(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                            <div className="mobile-item-controls">
                              <div className="invoice-qty-controls">
                                <button onClick={() => updateQuantity(item._id, -1)}>
                                  <Minus size={12} />
                                </button>
                                <span>{item.quantity}</span>
                                <button onClick={() => updateQuantity(item._id, 1)}>
                                  <Plus size={12} />
                                </button>
                              </div>
                              <button 
                                className="remove-item-btn"
                                onClick={() => removeFromCart(item._id)}
                              >
                                <Trash2 size={12} />
                                Remove
                              </button>
                            </div>
                          </div>
                  </div>
                        <div className="col-qty">
                          <div className="invoice-qty-controls desktop-only">
                    <button onClick={() => updateQuantity(item._id, -1)}>
                              <Minus size={12} />
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item._id, 1)}>
                              <Plus size={12} />
                    </button>
                  </div>
                        </div>
                        <div className="col-price">
                          <span className="unit-price">₹{item.price.toLocaleString()}</span>
                        </div>
                        <div className="col-total">
                          <span className="line-total">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              ))}
                  </div>
                </>
              )}
            </div>

            {/* Invoice Footer / Summary */}
            {cart.length > 0 && (
              <div className="invoice-footer">
                {/* Coupon Section */}
                <div className="coupon-section">
                  {!appliedCoupon ? (
                    <div className="coupon-input-wrapper">
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          setCouponError("");
                        }}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleApplyCoupon();
                          }
                        }}
                        className="coupon-input"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={validatingCoupon || !couponCode.trim()}
                        className="coupon-apply-btn"
                      >
                        {validatingCoupon ? "..." : "Apply"}
                      </button>
                    </div>
                  ) : (
                    <div className="coupon-applied">
                      <div className="coupon-applied-info">
                        <Tag size={16} />
                        <span>{appliedCoupon.code}</span>
                        <span className="coupon-discount-text">-₹{discount.toLocaleString()}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="coupon-remove-btn"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  {couponError && (
                    <div className="coupon-error">{couponError}</div>
                  )}
                </div>

                <div className="invoice-summary">
                  <div className="summary-row">
                    <span>Subtotal ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                    <span>₹{getCartSubtotal().toLocaleString()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-row discount-row">
                      <span>Discount ({appliedCoupon?.code})</span>
                      <span className="discount-amount">-₹{discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Delivery</span>
                    <span className="free-delivery">FREE</span>
                  </div>
                  <div className="summary-divider"></div>
                  <div className="summary-row total-row">
                    <span>Total Amount</span>
                    <span className="grand-total">₹{getCartTotal().toLocaleString()}</span>
                  </div>
                </div>
              <Button
                variant="primary"
                fullWidth
                size="large"
                onClick={() => setShowOrderForm(true)}
                  className="checkout-btn"
              >
                  Proceed to Checkout
              </Button>
                <p className="payment-note">
                  <span>💳</span> Cash on Delivery Available
                </p>
            </div>
            )}
          </div>
        </div>
      )}

      {/* Order Form Modal */}
      {showOrderForm && (
        <div className="sf-modal-overlay" onClick={() => setShowOrderForm(false)}>
          <div className="sf-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sf-modal-header">
              <h2>Complete Your Order</h2>
              <button className="sf-close-btn" onClick={() => setShowOrderForm(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleOrderSubmit} className="sf-order-form">
              <div className="sf-form-group">
                <label>Your Name *</label>
                <input
                  type="text"
                  value={orderForm.name}
                  onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })}
                  placeholder="Enter your name"
                  required
                />
              </div>
              <div className="sf-form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={orderForm.email}
                  onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })}
                  placeholder="your@email.com"
                />
              </div>
              <div className="sf-form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={orderForm.phone}
                  onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
              <div className="sf-form-group">
                <label>Address *</label>
                <input
                  type="text"
                  value={orderForm.street}
                  onChange={(e) => setOrderForm({ ...orderForm, street: e.target.value })}
                  placeholder="House no, Street"
                  required
                />
              </div>
              <div className="sf-form-row">
                <div className="sf-form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    value={orderForm.city}
                    onChange={(e) => setOrderForm({ ...orderForm, city: e.target.value })}
                    placeholder="City"
                    required
                  />
                </div>
                <div className="sf-form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    value={orderForm.state}
                    onChange={(e) => setOrderForm({ ...orderForm, state: e.target.value })}
                    placeholder="State"
                    required
                  />
                </div>
              </div>
              <div className="sf-form-group">
                <label>Pincode *</label>
                <input
                  type="text"
                  value={orderForm.pincode}
                  onChange={(e) => setOrderForm({ ...orderForm, pincode: e.target.value })}
                  placeholder="123456"
                  required
                />
              </div>
              <div className="sf-order-summary">
                <h4>Order Total</h4>
                <span>₹{getCartTotal()}</span>
              </div>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="large"
                icon={Send}
                loading={orderSubmitting}
              >
                Place Order (COD)
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="sf-footer">
        {store.contact?.address && (
          <div className="sf-footer-address">
            <MapPin size={16} />
            <span>
              {store.contact.address.street && `${store.contact.address.street}, `}
              {store.contact.address.city && `${store.contact.address.city}`}
            </span>
          </div>
        )}
        <p className="sf-powered">
          Powered by <Link to="/">StoreCraft</Link>
        </p>
      </footer>
    </div>
  );

  // If NOT in preview mode, show storefront directly like a normal website
  if (!isPreviewMode) {
    return storefrontContent;
  }

  // Preview mode - show with developer toolbar
  return (
    <div className="storefront-preview-wrapper">
      {/* Preview Toolbar */}
      <div className="preview-toolbar">
        <div className="toolbar-left">
          <Link to="/dashboard" className="back-to-dashboard">
            <ArrowLeft size={16} />
            Dashboard
          </Link>
          <div className="preview-badge">
            <span className="dot"></span>
            Preview Mode
          </div>
        </div>

        <div className="toolbar-center">
          <div className="store-preview-info">
            <div className="store-icon">
              <Store size={16} />
            </div>
            <span className="store-name">{store.name}</span>
            <span className="store-url">/{storeSlug}</span>
          </div>
        </div>

        <div className="toolbar-right">
          <div className="device-toggle">
            <button
              className={`device-btn ${viewMode === "desktop" ? "active" : ""}`}
              onClick={() => setViewMode("desktop")}
            >
              <Monitor size={16} />
              Desktop
            </button>
            <button
              className={`device-btn ${viewMode === "mobile" ? "active" : ""}`}
              onClick={() => setViewMode("mobile")}
            >
              <Smartphone size={16} />
              Mobile
            </button>
          </div>

          <a
            href={`/store/${storeSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="open-store-btn"
          >
            <ExternalLink size={14} />
            Open Live Site
          </a>
        </div>
      </div>

      {/* Preview Container */}
      <div className="preview-container">
        <div className={`preview-frame ${viewMode}`}>
          {viewMode === "mobile" && <div className="mobile-notch" />}
          <div className="preview-content">
            {storefrontContent}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Storefront;
