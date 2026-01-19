import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, Users, Eye, ShoppingCart, Calendar, Store } from "lucide-react";
import { Card } from "../../components/common";
import { analyticsAPI } from "../../utils/api";
import { useStore } from "../../contexts/StoreContext";
import "./Analytics.css";

const Analytics = () => {
  const { store } = useStore();
  const [dashboardData, setDashboardData] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState("30days");

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      if (!store) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const [dashboardRes, salesRes] = await Promise.all([
          analyticsAPI.getDashboardStats(),
          analyticsAPI.getSalesData(period)
        ]);

        setDashboardData(dashboardRes.data);
        setSalesData(salesRes.data.data || []);
      } catch (err) {
        console.error("Error fetching analytics data:", err);
        setError("Failed to load analytics data");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [store, period]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatGrowth = (growth) => {
    if (growth === 0) return "0%";
    const sign = growth > 0 ? "+" : "";
    return `${sign}${growth.toFixed(1)}%`;
  };

  const getPeriodLabel = () => {
    switch (period) {
      case "7days":
        return "Last 7 days";
      case "30days":
        return "Last 30 days";
      case "90days":
        return "Last 90 days";
      default:
        return "Last 30 days";
    }
  };

  // Calculate max values for chart scaling
  const maxRevenue = salesData.length > 0 
    ? Math.max(...salesData.map(d => d.revenue || 0), 1)
    : 1;
  const maxOrders = salesData.length > 0
    ? Math.max(...salesData.map(d => d.orders || 0), 1)
    : 1;

  const stats = dashboardData
    ? [
        {
          label: "Total Views",
          value: dashboardData.stats.totalViews || 0,
          icon: Eye,
          change: "",
          color: "blue"
        },
        {
          label: "Unique Visitors",
          value: dashboardData.stats.totalViews || 0, // Approximate as same as views for now
          icon: Users,
          change: "",
          color: "purple"
        },
        {
          label: "Orders",
          value: dashboardData.stats.totalOrders || 0,
          icon: ShoppingCart,
          change: formatGrowth(dashboardData.stats.orderGrowth || 0),
          color: "green"
        },
        {
          label: "Revenue",
          value: formatCurrency(dashboardData.stats.totalRevenue || 0),
          icon: TrendingUp,
          change: formatGrowth(dashboardData.stats.revenueGrowth || 0),
          color: "orange"
        }
      ]
    : [
        { label: "Total Views", value: "0", icon: Eye, change: "+0%", color: "blue" },
        { label: "Unique Visitors", value: "0", icon: Users, change: "+0%", color: "purple" },
        { label: "Orders", value: "0", icon: ShoppingCart, change: "+0%", color: "green" },
        { label: "Revenue", value: "₹0", icon: TrendingUp, change: "+0%", color: "orange" }
      ];

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short"
    }).format(date);
  };

  if (!store) {
    return (
      <div className="analytics-page">
        <div className="empty-state">
          <Store size={48} />
          <h3>No Store Found</h3>
          <p>Please create a store first to view analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p>Track your store performance and growth</p>
        </div>
        <div className="date-filter-wrapper">
          <select
            className="date-filter-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
          </select>
          <div className="date-filter">
            <Calendar size={18} />
            <span>{getPeriodLabel()}</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading analytics data...</p>
        </div>
      ) : error ? (
        <Card className="error-card">
          <p>{error}</p>
        </Card>
      ) : (
        <>
          <div className="analytics-stats">
            {stats.map((stat, index) => (
              <Card key={index} className={`analytics-stat stat-${stat.color}`}>
                <div className={`stat-icon stat-icon-${stat.color}`}>
                  <stat.icon size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-value">{stat.value}</span>
                  <span className="stat-label">{stat.label}</span>
                </div>
                {stat.change && (
                  <span className={`stat-change ${stat.change.startsWith("+") ? "positive" : stat.change.startsWith("-") ? "negative" : ""}`}>
                    {stat.change}
                  </span>
                )}
              </Card>
            ))}
          </div>

          <div className="analytics-charts">
            <Card className="chart-card">
              <h3>Revenue Overview</h3>
              {salesData.length > 0 ? (
                <div className="chart-container">
                  <div className="chart-bars">
                    {salesData.map((item, index) => (
                      <div key={index} className="chart-bar-wrapper">
                        <div className="chart-bar-label">{formatDate(item._id)}</div>
                        <div className="chart-bar-container">
                          <div
                            className="chart-bar revenue-bar"
                            style={{
                              height: `${(item.revenue / maxRevenue) * 100}%`
                            }}
                            title={`₹${item.revenue || 0}`}
                          />
                        </div>
                        <div className="chart-bar-value">
                          ₹{item.revenue || 0}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="chart-placeholder">
                  <BarChart3 size={64} />
                  <p>Sales data will appear here once you start receiving orders</p>
                </div>
              )}
            </Card>

            <Card className="chart-card">
              <h3>Orders Overview</h3>
              {salesData.length > 0 ? (
                <div className="chart-container">
                  <div className="chart-bars">
                    {salesData.map((item, index) => (
                      <div key={index} className="chart-bar-wrapper">
                        <div className="chart-bar-label">{formatDate(item._id)}</div>
                        <div className="chart-bar-container">
                          <div
                            className="chart-bar orders-bar"
                            style={{
                              height: `${(item.orders / maxOrders) * 100}%`
                            }}
                            title={`${item.orders || 0} orders`}
                          />
                        </div>
                        <div className="chart-bar-value">
                          {item.orders || 0}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="chart-placeholder">
                  <TrendingUp size={64} />
                  <p>Orders data will appear here once you start receiving orders</p>
                </div>
              )}
            </Card>
          </div>

          <Card className="coming-soon-card">
            <div className="coming-soon-content">
              <h2>🚀 More Analytics Coming Soon</h2>
              <p>
                We're working on detailed analytics including conversion rates,
                top products, customer demographics, and more!
              </p>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default Analytics;

