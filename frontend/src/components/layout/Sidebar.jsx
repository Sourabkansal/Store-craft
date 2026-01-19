import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  BarChart3,
  Tag,
  CreditCard,
  Settings,
  LogOut,
  ExternalLink
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { APP_NAME } from "../../utils/constants";
import "./Sidebar.css";

const iconMap = {
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  BarChart3,
  Tag,
  CreditCard,
  Settings
};

const DASHBOARD_LINKS = [
  { name: "Overview", path: "/dashboard", icon: "LayoutDashboard" },
  { name: "My Store", path: "/dashboard/store", icon: "Store" },
  { name: "Products", path: "/dashboard/products", icon: "Package" },
  { name: "Orders", path: "/dashboard/orders", icon: "ShoppingCart" },
  { name: "Analytics", path: "/dashboard/analytics", icon: "BarChart3" },
  { name: "Coupons", path: "/dashboard/coupons", icon: "Tag" },
  { name: "Subscription", path: "/dashboard/subscription", icon: "CreditCard" },
  { name: "Settings", path: "/dashboard/settings", icon: "Settings" }
];

const Sidebar = () => {
  const { logout } = useAuth();
  const { store } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <NavLink to="/" className="sidebar-brand">
          <Store size={28} />
          <span>{APP_NAME}</span>
        </NavLink>
      </div>

      <nav className="sidebar-nav">
        <ul className="sidebar-menu">
          {DASHBOARD_LINKS.map((link) => {
            const Icon = iconMap[link.icon];
            return (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  end={link.path === "/dashboard"}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={20} />
                  <span>{link.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {store && (
        <div className="sidebar-store-link">
          <a
            href={`/${store.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="view-store-btn"
          >
            <ExternalLink size={18} />
            <span>View Live Store</span>
          </a>
        </div>
      )}

      <div className="sidebar-footer">
        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

