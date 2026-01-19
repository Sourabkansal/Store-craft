import { useState, useEffect } from "react";
import { 
  ShoppingCart, 
  Search, 
  Filter, 
  Eye, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Truck,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  ChevronDown
} from "lucide-react";
import { useStore } from "../../contexts/StoreContext";
import { Card, Button, Modal } from "../../components/common";
import { orderAPI } from "../../utils/api";
import "./Orders.css";

const Orders = () => {
  const { store } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });

  useEffect(() => {
    if (store) {
      loadOrders();
    }
  }, [store, statusFilter]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const params = { page: pagination.page, limit: 20 };
      if (statusFilter !== "all") {
        params.status = statusFilter;
      }
      const response = await orderAPI.getOrders(params);
      setOrders(response.data.orders || []);
      setPagination(response.data.pagination || { page: 1, total: 0, pages: 1 });
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      setUpdating(true);
      await orderAPI.updateOrderStatus(orderId, status);
      // Update local state
      setOrders(orders.map(order => 
        order._id === orderId ? { ...order, status } : order
      ));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status });
      }
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Failed to update order status");
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.orderNumber?.toLowerCase().includes(searchLower) ||
      order.customer?.name?.toLowerCase().includes(searchLower) ||
      order.customer?.phone?.includes(searchTerm)
    );
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock size={14} />;
      case "confirmed":
        return <CheckCircle size={14} />;
      case "processing":
        return <Package size={14} />;
      case "shipped":
        return <Truck size={14} />;
      case "delivered":
        return <CheckCircle size={14} />;
      case "cancelled":
        return <XCircle size={14} />;
      default:
        return <Clock size={14} />;
    }
  };

  const getStatusLabel = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatAddress = (address) => {
    if (!address) return "N/A";
    const parts = [
      address.street,
      address.city,
      address.state,
      address.pincode
    ].filter(Boolean);
    return parts.join(", ");
  };

  if (loading && orders.length === 0) {
    return (
      <div className="orders-page">
        <div className="page-header">
          <div>
            <h1>Orders</h1>
            <p>Loading orders...</p>
          </div>
        </div>
        <Card className="loading-card">
          <div className="loading-spinner"></div>
          <p>Fetching orders from server...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p>Manage and track customer orders ({pagination.total} total)</p>
        </div>
        <Button 
          variant="outline" 
          icon={RefreshCw} 
          onClick={loadOrders}
          loading={loading}
        >
          Refresh
        </Button>
      </div>

      <div className="orders-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by order number, customer name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-dropdown">
          <Filter size={16} />
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <ChevronDown size={16} className="dropdown-icon" />
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <Card className="empty-orders">
          <div className="empty-state">
            <ShoppingCart size={64} />
            <h3>{searchTerm || statusFilter !== "all" ? "No orders found" : "No orders yet"}</h3>
            <p>
              {searchTerm || statusFilter !== "all"
                ? "Try different filters"
                : "When customers place orders, they'll appear here"}
            </p>
          </div>
        </Card>
      ) : (
        <Card padding="none" className="orders-card">
          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="order-id">
                      <span className="order-number">#{order.orderNumber || order._id.slice(-6)}</span>
                    </td>
                    <td className="customer-cell">
                      <div className="customer-info">
                        <span className="customer-name">{order.customer?.name || "N/A"}</span>
                        <span className="customer-phone">{order.customer?.phone || ""}</span>
                      </div>
                    </td>
                    <td>
                      <span className="items-count">{order.items?.length || 0} items</span>
                    </td>
                    <td className="order-total">₹{order.pricing?.total?.toLocaleString() || 0}</td>
                    <td>
                      <span className={`status-badge status-${order.status}`}>
                        {getStatusIcon(order.status)}
                        {getStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="order-date">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short"
                      })}
                    </td>
                    <td>
                      <button
                        className="view-btn"
                        onClick={() => setSelectedOrder(order)}
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Order Details Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order #${selectedOrder?.orderNumber || selectedOrder?._id?.slice(-6)}`}
        size="large"
      >
        {selectedOrder && (
          <div className="order-details">
            {/* Order Status Banner */}
            <div className={`order-status-banner status-${selectedOrder.status}`}>
              {getStatusIcon(selectedOrder.status)}
              <span>Order {getStatusLabel(selectedOrder.status)}</span>
              <span className="order-date-badge">
                <Calendar size={14} />
                {formatDate(selectedOrder.createdAt)}
              </span>
            </div>

            {/* Customer & Shipping Info */}
            <div className="detail-grid">
              <div className="detail-section">
                <h4>
                  <span className="section-icon"><Phone size={16} /></span>
                  Customer Information
                </h4>
                <div className="detail-content">
                  <p><strong>Name:</strong> {selectedOrder.customer?.name}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer?.email || "N/A"}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer?.phone}</p>
                </div>
              </div>
              <div className="detail-section">
                <h4>
                  <span className="section-icon"><MapPin size={16} /></span>
                  Shipping Address
                </h4>
                <div className="detail-content">
                  <p>{formatAddress(selectedOrder.shippingAddress)}</p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="detail-section items-section">
              <h4>
                <span className="section-icon"><Package size={16} /></span>
                Order Items
              </h4>
              <div className="order-items-list">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <div className="item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <div className="item-image-placeholder">
                          <Package size={20} />
                        </div>
                      )}
                    </div>
                    <div className="item-details">
                      <span className="item-name">{item.name}</span>
                      <span className="item-qty">Qty: {item.quantity}</span>
                    </div>
                    <div className="item-price">
                      <span className="unit-price">₹{item.price?.toLocaleString()}</span>
                      <span className="line-total">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Order Summary */}
              <div className="order-summary">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{selectedOrder.pricing?.subtotal?.toLocaleString() || 0}</span>
                </div>
                {selectedOrder.pricing?.shipping > 0 && (
                  <div className="summary-row">
                    <span>Shipping</span>
                    <span>₹{selectedOrder.pricing?.shipping?.toLocaleString()}</span>
                  </div>
                )}
                {selectedOrder.pricing?.tax > 0 && (
                  <div className="summary-row">
                    <span>Tax</span>
                    <span>₹{selectedOrder.pricing?.tax?.toLocaleString()}</span>
                  </div>
                )}
                <div className="summary-row total">
                  <span>Total</span>
                  <span>₹{selectedOrder.pricing?.total?.toLocaleString() || 0}</span>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="detail-section payment-section">
              <h4>
                <span className="section-icon"><CreditCard size={16} /></span>
                Payment
              </h4>
              <div className="payment-info">
                <span className={`payment-method ${selectedOrder.payment?.method}`}>
                  {selectedOrder.payment?.method === "cod" ? "Cash on Delivery" : 
                   selectedOrder.payment?.method === "upi" ? "UPI" : "Card"}
                </span>
                <span className={`payment-status ${selectedOrder.payment?.status}`}>
                  {selectedOrder.payment?.status === "completed" ? "Paid" : 
                   selectedOrder.payment?.status === "pending" ? "Pending" : "Failed"}
                </span>
              </div>
            </div>

            {/* Update Status */}
            <div className="detail-section">
              <h4>Update Order Status</h4>
              <div className="status-buttons">
                {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((status) => (
                  <button
                    key={status}
                    className={`status-btn ${status} ${selectedOrder.status === status ? "active" : ""}`}
                    onClick={() => updateOrderStatus(selectedOrder._id, status)}
                    disabled={updating}
                  >
                    {getStatusIcon(status)}
                    {getStatusLabel(status)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Orders;
