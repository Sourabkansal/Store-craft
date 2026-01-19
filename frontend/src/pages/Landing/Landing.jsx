import { Link } from "react-router-dom";
import {
  Rocket,
  Palette,
  Globe,
  BarChart3,
  CreditCard,
  Headphones,
  ChevronRight,
  Check,
  Star,
  Zap,
  Shield,
  Users,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { Navbar, Footer } from "../../components/layout";
import Button from "../../components/common/Button";
import { APP_NAME, APP_TAGLINE, PLANS } from "../../utils/constants";
import "./Landing.css";

const features = [
  {
    icon: Rocket,
    title: "Launch in Minutes",
    description: "No technical skills needed. Set up your professional online store in under 10 minutes."
  },
  {
    icon: Palette,
    title: "Beautiful Templates",
    description: "Choose from stunning, mobile-responsive templates designed for conversions."
  },
  {
    icon: Globe,
    title: "Instant URL",
    description: "Get your own branded URL instantly. Share it on WhatsApp, Instagram, anywhere!"
  },
  {
    icon: BarChart3,
    title: "Sales Analytics",
    description: "Track your visitors, sales, and growth with our easy-to-understand dashboard."
  },
  {
    icon: CreditCard,
    title: "Easy Payments",
    description: "Accept payments via UPI, cards, and wallets. Money directly to your account."
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Our team is always here to help you succeed with dedicated support."
  }
];

const steps = [
  {
    number: "01",
    title: "Sign Up",
    description: "Create your free account in seconds. No credit card required."
  },
  {
    number: "02",
    title: "Set Up Store",
    description: "Add your business details, choose a template, and customize your store."
  },
  {
    number: "03",
    title: "Add Products",
    description: "Upload your products with photos, prices, and descriptions."
  },
  {
    number: "04",
    title: "Start Selling",
    description: "Share your store link and start receiving orders!"
  }
];

const testimonials = [
  {
    name: "Priya Sharma",
    business: "Priya's Boutique",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    text: "I was selling only through WhatsApp. Now with StoreCraft, I have a proper store and my sales doubled in 2 months!"
  },
  {
    name: "Rahul Verma",
    business: "Fresh Farms",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    text: "Setting up my organic produce store was so easy. My customers love ordering online now."
  },
  {
    name: "Anjali Patel",
    business: "Craft Corner",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
    text: "As a home baker, I needed something simple. StoreCraft is perfect for small businesses like mine!"
  }
];

const Landing = () => {
  return (
    <div className="landing">
      <Navbar />

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-gradient"></div>
          <div className="hero-grid"></div>
        </div>
        <div className="hero-container">
          <div className="hero-content">
            <p className="hero-tagline">Build • Launch • Grow</p>
          <div className="hero-badge">
            <Zap size={16} />
            <span>Trusted by 10,000+ small businesses</span>
          </div>
          <h1 className="hero-title">
              Your Business Deserves a
              <span className="gradient-text"> Professional Store</span>
          </h1>
          <p className="hero-subtitle">
              Create a stunning online store in minutes. No coding required.
              Join thousands of entrepreneurs who've transformed their business with our platform.
          </p>
          <div className="hero-cta">
            <Link to="/register">
                <Button variant="primary" size="large" icon={ArrowRight} iconPosition="right">
                  Start Your Free Trial
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button variant="secondary" size="large">
                See How It Works
              </Button>
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-value">10K+</span>
              <span className="stat-label">Active Stores</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-value">₹50Cr+</span>
              <span className="stat-label">Sales Processed</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-value">4.9</span>
              <span className="stat-label">User Rating</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="mockup-container">
            <div className="mockup-phone">
              <div className="phone-screen">
                <div className="store-preview">
                  <div className="store-header-preview">
                    <div className="store-logo-preview"></div>
                    <div className="store-name-preview"></div>
                  </div>
                  <div className="products-grid-preview">
                    <div className="product-card-preview"></div>
                    <div className="product-card-preview"></div>
                    <div className="product-card-preview"></div>
                    <div className="product-card-preview"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="section-container">
          <div className="section-header">
            <span className="section-label">Features</span>
            <h2 className="section-title">Everything You Need to Sell Online</h2>
            <p className="section-subtitle">
              Powerful tools designed specifically for small businesses and entrepreneurs
            </p>
            <p className="section-tagline">"Simplicity meets power – built for your success"</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">
                  <feature.icon size={28} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="how-it-works">
        <div className="section-container">
          <div className="section-header">
            <span className="section-label">How It Works</span>
            <h2 className="section-title">Get Online in 4 Simple Steps</h2>
            <p className="section-subtitle">
              From sign up to your first sale – it's easier than you think
            </p>
            <p className="section-tagline">"Your journey from idea to income starts here"</p>
          </div>
          <div className="steps-grid">
            {steps.map((step, index) => (
              <div key={index} className="step-card">
                <div className="step-number">{step.number}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>
                {index < steps.length - 1 && (
                  <div className="step-connector">
                    <ChevronRight size={24} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="pricing">
        <div className="section-container">
          <div className="section-header">
            <span className="section-label">Pricing</span>
            <h2 className="section-title">Simple, Transparent Pricing</h2>
            <p className="section-subtitle">
              Start free, upgrade when you're ready. No hidden fees, ever.
            </p>
            <p className="section-tagline">"Invest in growth, not guesswork"</p>
          </div>
          <div className="pricing-grid">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`pricing-card ${plan.recommended ? "recommended" : ""}`}
              >
                {plan.recommended && (
                  <div className="recommended-badge">
                    <Star size={14} />
                    Most Popular
                  </div>
                )}
                <h3 className="plan-name">{plan.name}</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">{plan.price}</span>
                  <span className="price-period">/month</span>
                </div>
                <ul className="plan-features">
                  {plan.features.map((feature, index) => (
                    <li key={index}>
                      <Check size={18} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="plan-cta">
                <Link to="/register">
                  <Button
                    variant={plan.recommended ? "primary" : "outline"}
                    fullWidth
                  >
                    Get Started
                  </Button>
                </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials">
        <div className="section-container">
          <div className="section-header">
            <span className="section-label">Testimonials</span>
            <h2 className="section-title">Loved by Small Business Owners</h2>
            <p className="section-subtitle">
              See what our customers are saying about their experience
            </p>
            <p className="section-tagline">"Real stories from real entrepreneurs"</p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="testimonial-stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
                <p className="testimonial-text">"{testimonial.text}"</p>
                <div className="testimonial-author">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="author-image"
                  />
                  <div className="author-info">
                    <span className="author-name">{testimonial.name}</span>
                    <span className="author-business">{testimonial.business}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <div className="cta-content">
            <p className="cta-tagline">Start Today • See Results Tomorrow</p>
            <h2>Ready to Transform Your Business?</h2>
            <p>Join thousands of successful entrepreneurs already using {APP_NAME} to grow their online presence</p>
            <div className="cta-buttons">
              <Link to="/register">
                <Button variant="primary" size="large" icon={TrendingUp} iconPosition="right">
                  Launch Your Store Now
                </Button>
              </Link>
            </div>
            <div className="cta-trust">
              <div className="trust-item">
                <Shield size={20} />
                <span>Secure & Reliable</span>
              </div>
              <div className="trust-item">
                <Users size={20} />
                <span>10K+ Happy Users</span>
              </div>
              <div className="trust-item">
                <Headphones size={20} />
                <span>24/7 Expert Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;
