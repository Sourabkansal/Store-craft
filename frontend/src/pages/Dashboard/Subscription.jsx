import { useState } from "react";
import { Check, Star, CreditCard, Calendar, Shield, Zap } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Card, Button } from "../../components/common";
import { PLANS } from "../../utils/constants";
import "./Subscription.css";

const Subscription = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Get current plan from user subscription
  const currentPlanId = user?.subscription?.plan || "free";
  const currentPlan = PLANS.find(p => p.id === currentPlanId) || PLANS[0];
  const isSubscriptionActive = user?.subscription?.isActive !== false;

  const handleSubscribe = async (planId) => {
    setSelectedPlan(planId);
    setLoading(true);
    // This will integrate with payment gateway
    setTimeout(() => {
      alert("Payment integration coming soon! Contact support for manual subscription.");
      setLoading(false);
      setSelectedPlan(null);
    }, 1000);
  };

  return (
    <div className="subscription-page">
      <div className="page-header">
        <div>
          <h1>Subscription</h1>
          <p>Choose the perfect plan for your business</p>
        </div>
      </div>

      {currentPlan && isSubscriptionActive ? (
        <Card className="current-plan-card">
          <div className="current-plan-header">
            <div className="current-plan-info">
              <div className="current-plan-icon">
                <Zap size={24} />
              </div>
              <div>
                <span className="plan-label">Current Plan</span>
                <h2>{currentPlan.name}</h2>
              </div>
            </div>
            <div className="plan-badge active">Active</div>
          </div>
          <div className="current-plan-details">
            <div className="detail-item">
              <CreditCard size={20} />
              <span>{currentPlan.priceLabel}</span>
            </div>
            <div className="detail-item">
              <Calendar size={20} />
              <span>Renews monthly</span>
            </div>
          </div>
          <div className="current-plan-features">
            {currentPlan.features.slice(0, 4).map((feature, idx) => (
              <div key={idx} className="feature-tag">
                <Check size={12} />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card className="trial-card">
          <div className="trial-content">
            <div className="trial-icon">🎁</div>
            <div className="trial-text">
              <h2>Start Your Free Trial</h2>
              <p>You're currently on a free trial. Choose a plan below to unlock all features!</p>
            </div>
          </div>
        </Card>
      )}

      <h2 className="plans-title">Available Plans</h2>

      <div className="plans-grid">
        {PLANS.map((plan) => {
          const isCurrent = currentPlanId === plan.id;
          const isUpgrade = PLANS.findIndex(p => p.id === plan.id) > PLANS.findIndex(p => p.id === currentPlanId);
          const isDowngrade = PLANS.findIndex(p => p.id === plan.id) < PLANS.findIndex(p => p.id === currentPlanId);
          
          return (
            <Card
              key={plan.id}
              className={`plan-card ${plan.recommended ? "recommended" : ""} ${isCurrent ? "current" : ""}`}
            >
              {plan.recommended && !isCurrent && (
                <div className="recommended-badge">
                  <Star size={14} />
                  Most Popular
                </div>
              )}
              
              {isCurrent && (
                <div className="current-badge">
                  <Check size={14} />
                  Your Plan
                </div>
              )}

              <div className="plan-header">
                <h3>{plan.name}</h3>
                <div className="plan-price">
                  <span className="currency">₹</span>
                  <span className="amount">{plan.price}</span>
                  <span className="period">/month</span>
                </div>
              </div>

              <ul className="plan-features">
                {plan.features.map((feature, idx) => (
                  <li key={idx}>
                    <Check size={18} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={isCurrent ? "secondary" : plan.recommended ? "primary" : "outline"}
                fullWidth
                disabled={isCurrent}
                loading={loading && selectedPlan === plan.id}
                onClick={() => handleSubscribe(plan.id)}
              >
                {isCurrent ? "Current Plan" : isUpgrade ? "Upgrade" : isDowngrade ? "Downgrade" : "Subscribe"}
              </Button>
            </Card>
          );
        })}
      </div>

      <Card className="secure-card">
        <div className="secure-content">
          <Shield size={24} />
          <div>
            <h3>Secure Payments</h3>
            <p>All payments are processed securely. We support UPI, Cards, and Net Banking.</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Subscription;

