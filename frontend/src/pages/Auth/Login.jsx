import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Store, ArrowRight } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Button, Input } from "../../components/common";
import { APP_NAME } from "../../utils/constants";
import "./Auth.css";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(formData.email, formData.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <Link to="/" className="auth-brand">
            <Store size={40} />
            <span>{APP_NAME}</span>
          </Link>
          <div className="auth-tagline">
            <h1>Welcome Back!</h1>
            <p>Sign in to manage your store and check your sales</p>
          </div>
          <div className="auth-features">
            <div className="auth-feature">
              <div className="feature-dot"></div>
              <span>Track your orders in real-time</span>
            </div>
            <div className="auth-feature">
              <div className="feature-dot"></div>
              <span>Manage products easily</span>
            </div>
            <div className="auth-feature">
              <div className="feature-dot"></div>
              <span>View analytics & grow your business</span>
            </div>
          </div>
        </div>
        <div className="auth-left-bg"></div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2>Sign In</h2>
            <p>Enter your credentials to access your dashboard</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              icon={Mail}
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              icon={Lock}
              required
            />

            <div className="auth-options">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={loading}
              icon={ArrowRight}
              iconPosition="right"
            >
              Sign In
            </Button>
          </form>

          <div className="auth-footer">
            <p>
              Don't have an account?{" "}
              <Link to="/register" className="auth-link">
                Create one now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

