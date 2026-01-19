import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Store,
  Package,
  ShoppingCart,
  TrendingUp,
  Eye,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ExternalLink
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { Card, Button } from "../../components/common";
import { analyticsAPI } from "../../utils/api";
import "./Dashboard.css";

const Overview = () => {
  const { user } = useAuth();
  const { store } = useStore();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!store) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await analyticsAPI.getDashboardStats();
        setDashboardData(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [store]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(date);
  };

  const formatGrowth = (growth) => {
    if (growth === 0) return "0%";
    const sign = growth > 0 ? "+" : "";
    return `${sign}${growth.toFixed(1)}%`;
  };

  const stats = dashboardData
    ? [
        {
          title: "Total Revenue",
          value: formatCurrency(dashboardData.stats.totalRevenue || 0),
          change: formatGrowth(dashboardData.stats.revenueGrowth || 0),
          trend: dashboardData.stats.revenueGrowth >= 0 ? "up" : "down",
          icon: DollarSign,
          color: "green"
        },
        {
          title: "Total Orders",
          value: dashboardData.stats.totalOrders || 0,
          change: formatGrowth(dashboardData.stats.orderGrowth || 0),
          trend: dashboardData.stats.orderGrowth >= 0 ? "up" : "down",
          icon: ShoppingCart,
          color: "blue"
        },
        {
          title: "Store Views",
          value: dashboardData.stats.totalViews || 0,
          change: "",
          trend: "neutral",
          icon: Eye,
          color: "purple"
        },
        {
          title: "Products",
          value: dashboardData.stats.totalProducts || 0,
          change: "",
          trend: "neutral",
          icon: Package,
          color: "orange"
        }
      ]
    : [
        {
          title: "Total Revenue",
          value: "₹0",
          change: "+0%",
          trend: "up",
          icon: DollarSign,
          color: "green"
        },
        {
          title: "Total Orders",
          value: "0",
          change: "+0%",
          trend: "up",
          icon: ShoppingCart,
          color: "blue"
        },
        {
          title: "Store Views",
          value: "0",
          change: "+0%",
          trend: "up",
          icon: Eye,
          color: "purple"
        },
        {
          title: "Products",
          value: "0",
          change: "",
          trend: "neutral",
          icon: Package,
          color: "orange"
        }
      ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="overview-page">
      <div className="page-header">
        <div>
          <h1>{getGreeting()}, {user?.name?.split(" ")[0] || "there"}! 👋</h1>
          <p>Here's what's happening with your store today.</p>
        </div>
        {store && (
          <a
            href={`/store/${store.slug}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" icon={ExternalLink}>
              View Store
            </Button>
          </a>
        )}
      </div>

      {!store ? (
        <Card className="setup-card" padding="large">
          <div className="setup-content">
            <div className="setup-icon">
              <Store size={48} />
            </div>
            <div className="setup-text">
              <h2>Let's Set Up Your Store</h2>
              <p>
                You haven't created your store yet. Set it up now to start selling online!
              </p>
            </div>
            <Link to="/dashboard/store">
              <Button variant="primary" icon={ArrowUpRight} iconPosition="right">
                Create Store
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <Card key={index} className="stat-card">
                <div className="stat-header">
                  <div className={`stat-icon stat-icon-${stat.color}`}>
                    <stat.icon size={20} />
                  </div>
                  {stat.change && (
                    <div className={`stat-change stat-change-${stat.trend}`}>
                      {stat.trend === "up" ? (
                        <ArrowUpRight size={14} />
                      ) : (
                        <ArrowDownRight size={14} />
                      )}
                      {stat.change}
                    </div>
                  )}
                </div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-title">{stat.title}</div>
              </Card>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="dashboard-section">
            <h2 className="section-title">Quick Actions</h2>
            <div className="quick-actions">
              <Link to="/dashboard/products">
                <Card hover className="action-card">
                  <div className="action-icon action-icon-orange">
                    <Plus size={24} />
                  </div>
                  <h3>Add Product</h3>
                  <p>Add a new product to your store</p>
                </Card>
              </Link>
              <Link to="/dashboard/store">
                <Card hover className="action-card">
                  <div className="action-icon action-icon-blue">
                    <Store size={24} />
                  </div>
                  <h3>Edit Store</h3>
                  <p>Update store details & appearance</p>
                </Card>
              </Link>
              <Link to="/dashboard/orders">
                <Card hover className="action-card">
                  <div className="action-icon action-icon-green">
                    <ShoppingCart size={24} />
                  </div>
                  <h3>View Orders</h3>
                  <p>Manage customer orders</p>
                </Card>
              </Link>
              <Link to="/dashboard/analytics">
                <Card hover className="action-card">
                  <div className="action-icon action-icon-purple">
                    <TrendingUp size={24} />
                  </div>
                  <h3>Analytics</h3>
                  <p>Track store performance</p>
                </Card>
              </Link>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="dashboard-section">
            <div className="section-header-row">
              <h2 className="section-title">Recent Orders</h2>
              <Link to="/dashboard/orders" className="view-all-link">
                View All
              </Link>
            </div>
            <Card padding="none">
              {loading ? (
                <div className="empty-state">
                  <div className="loading-spinner" />
                  <p>Loading orders...</p>
                </div>
              ) : error ? (
                <div className="empty-state">
                  <ShoppingCart size={48} />
                  <h3>Error loading orders</h3>
                  <p>{error}</p>
                </div>
              ) : dashboardData?.recentOrders?.length > 0 ? (
                <div className="recent-orders-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recentOrders.map((order) => (
                        <tr key={order._id}>
                          <td>
                            <Link
                              to={`/dashboard/orders/${order._id}`}
                              className="order-link"
                            >
                              #{order.orderNumber || order._id.slice(-6)}
                            </Link>
                          </td>
                          <td>{order.customer?.name || "N/A"}</td>
                          <td className="order-amount">
                            {formatCurrency(order.pricing?.total || 0)}
                          </td>
                          <td>
                            <span className={`status-badge status-${order.status}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="order-date">
                            {formatDate(order.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <ShoppingCart size={48} />
                  <h3>No orders yet</h3>
                  <p>When customers place orders, they'll appear here</p>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default Overview;

