import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Store, LogOut, User } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { APP_NAME, NAV_LINKS } from "../../utils/constants";
import Button from "../common/Button";
import "./Navbar.css";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Store size={32} className="brand-icon" />
          <span className="brand-name">{APP_NAME}</span>
        </Link>

        <div className={`navbar-menu ${isMenuOpen ? "active" : ""}`}>
          <ul className="nav-links">
            {NAV_LINKS.map((link) => (
              <li key={link.name}>
                <a href={link.href} className="nav-link" onClick={() => setIsMenuOpen(false)}>
                  {link.name}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="nav-user">
                  <User size={20} />
                  <span>{user?.name || "Dashboard"}</span>
                </Link>
                <Button variant="ghost" onClick={handleLogout} icon={LogOut}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>

        <button
          className="navbar-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

