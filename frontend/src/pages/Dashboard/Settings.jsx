import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Lock, Bell, Trash2, Save, Crown, Zap, ChevronRight, Check } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Card, Button, Input } from "../../components/common";
import { PLANS } from "../../utils/constants";
import { authAPI, userAPI } from "../../utils/api";
import "./Settings.css";

const Settings = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [currentPlanId, setCurrentPlanId] = useState("free");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserSubscription();
  }, [user]);

  const fetchUserSubscription = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const response = await userAPI.getSubscription();
      const planId = response.data?.subscription?.plan || user?.subscription?.plan || "free";
      setCurrentPlanId(planId);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      setCurrentPlanId(user?.subscription?.plan || "free");
    } finally {
      setLoading(false);
    }
  };

  // Get current plan info
  const currentPlan = PLANS.find(p => p.id === currentPlanId) || PLANS[0];

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || ""
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || ""
      });
    }
  }, [user]);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [notificationData, setNotificationData] = useState({
    orderNotifications: true,
    emailUpdates: true,
    marketingUpdates: false
  });

  useEffect(() => {
    if (user?.notifications) {
      setNotificationData({
        orderNotifications: user.notifications.orderNotifications !== false,
        emailUpdates: user.notifications.emailUpdates !== false,
        marketingUpdates: user.notifications.marketingUpdates === true
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleNotificationChange = (e) => {
    const { name, checked } = e.target;
    setNotificationData({ ...notificationData, [name]: checked });
  };

  const handleNotificationsSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const response = await authAPI.updateNotifications(notificationData);
      // Update user context with new notification preferences
      if (response.data?.user) {
        await updateUser({ notifications: response.data.user.notifications });
      }
      alert("Notification preferences updated successfully!");
    } catch (error) {
      console.error("Error updating notifications:", error);
      alert(error.response?.data?.message || "Failed to update notification preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const updatedUser = await updateUser(profileData);
      alert("Profile updated successfully!");
      // Refresh subscription info in case it changed
      if (updatedUser?.subscription?.plan) {
        setCurrentPlanId(updatedUser.subscription.plan);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(error.response?.data?.message || "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }
    
    setSaving(true);
    
    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      alert("Password changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (error) {
      console.error("Error changing password:", error);
      alert(error.response?.data?.message || "Failed to change password. Please check your current password and try again.");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell }
  ];

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account settings and preferences</p>
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`settings-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon size={20} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="settings-content">
          {activeTab === "profile" && (
            <>
              <Card>
                <h2>Profile Information</h2>
                <p className="section-desc">Update your personal information</p>

                <form onSubmit={handleProfileSubmit} className="settings-form">
                  <Input
                    label="Full Name"
                    name="name"
                    value={profileData.name}
                    onChange={handleProfileChange}
                    placeholder="Your name"
                    icon={User}
                  />

                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    placeholder="your@email.com"
                    disabled
                  />

                  <Input
                    label="Phone Number"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleProfileChange}
                    placeholder="+91 98765 43210"
                  />

                  <div className="form-actions">
                    <Button type="submit" variant="primary" loading={saving} icon={Save}>
                      Save Changes
                    </Button>
                  </div>
                </form>
              </Card>

              {/* Subscription Plan Card */}
              <Card className="subscription-card">
                <div className="subscription-header">
                  <div className="subscription-icon">
                    <Crown size={24} />
                  </div>
                  <div>
                    <h2>Current Plan</h2>
                    <p className="section-desc">Manage your subscription</p>
                  </div>
                </div>

                <div className="current-plan-box">
                  <div className="plan-info">
                    <div className="plan-badge">
                      <Zap size={16} />
                      <span>{currentPlan.name}</span>
                    </div>
                    <div className="plan-price">
                      <span className="price-amount">{currentPlan.priceLabel}</span>
                      {user?.subscription?.isActive !== false && (
                        <span className="plan-status active">Active</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="plan-features-preview">
                    {currentPlan.features.slice(0, 3).map((feature, index) => (
                      <div key={index} className="feature-item">
                        <Check size={14} />
                        <span>{feature}</span>
                      </div>
                    ))}
                    {currentPlan.features.length > 3 && (
                      <span className="more-features">+{currentPlan.features.length - 3} more features</span>
                    )}
                  </div>

                  <div className="plan-actions">
                    <Button 
                      variant="primary" 
                      icon={ChevronRight}
                      onClick={() => navigate('/dashboard/subscription')}
                    >
                      {currentPlanId === 'professional' ? 'Manage Plan' : 'Upgrade Plan'}
                    </Button>
                    <Button 
                      variant="secondary"
                      onClick={() => navigate('/dashboard/subscription')}
                    >
                      View All Plans
                    </Button>
                  </div>
                </div>

                {currentPlanId !== 'professional' && (
                  <div className="upgrade-banner">
                    <div className="upgrade-content">
                      <Zap size={20} />
                      <div>
                        <strong>Upgrade to Professional</strong>
                        <p>Get unlimited products, API access & more!</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="small"
                      onClick={() => navigate('/dashboard/subscription')}
                    >
                      Upgrade Now
                    </Button>
                  </div>
                )}
              </Card>
            </>
          )}

          {activeTab === "security" && (
            <Card>
              <h2>Change Password</h2>
              <p className="section-desc">Update your password regularly for security</p>

              <form onSubmit={handlePasswordSubmit} className="settings-form">
                <Input
                  label="Current Password"
                  name="currentPassword"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  icon={Lock}
                  required
                />

                <Input
                  label="New Password"
                  name="newPassword"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  icon={Lock}
                  required
                />

                <Input
                  label="Confirm New Password"
                  name="confirmPassword"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  icon={Lock}
                  required
                />

                <div className="form-actions">
                  <Button type="submit" variant="primary" loading={saving} icon={Save}>
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card>
              <h2>Notification Preferences</h2>
              <p className="section-desc">Manage how you receive notifications</p>

              <form onSubmit={handleNotificationsSubmit} className="settings-form">
                <div className="notification-settings">
                  <div className="notification-item">
                    <div className="notification-info">
                      <h4>Order Notifications</h4>
                      <p>Get notified when you receive new orders</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="orderNotifications"
                        checked={notificationData.orderNotifications}
                        onChange={handleNotificationChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="notification-item">
                    <div className="notification-info">
                      <h4>Email Updates</h4>
                      <p>Receive weekly summary and tips via email</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="emailUpdates"
                        checked={notificationData.emailUpdates}
                        onChange={handleNotificationChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="notification-item">
                    <div className="notification-info">
                      <h4>Marketing Updates</h4>
                      <p>Receive news about new features and promotions</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="marketingUpdates"
                        checked={notificationData.marketingUpdates}
                        onChange={handleNotificationChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="form-actions">
                  <Button type="submit" variant="primary" loading={saving} icon={Save}>
                    Save Preferences
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Danger Zone */}
          <Card className="danger-zone">
            <h2>Danger Zone</h2>
            <p className="section-desc">Irreversible actions</p>

            <div className="danger-action">
              <div className="danger-info">
                <h4>Delete Account</h4>
                <p>Permanently delete your account and all associated data</p>
              </div>
              <Button variant="danger" icon={Trash2}>
                Delete Account
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;

