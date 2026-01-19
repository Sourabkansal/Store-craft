import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Store,
  Image,
  Globe,
  Layout,
  Save,
  ExternalLink,
  Copy,
  Check,
  Smartphone,
  Monitor,
  ShoppingBag,
  Star,
  Sparkles,
  Eye,
  Rocket,
  AlertCircle,
  Crown,
  X
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useStore } from "../../contexts/StoreContext";
import { Card, Button, Input, Modal } from "../../components/common";
import { STORE_CATEGORIES, PLANS } from "../../utils/constants";
import "./StoreBuilder.css";

// Template definitions with their characteristics
const templates = [
  {
    id: "modern",
    name: "Modern Store",
    description: "Bold hero sections with vibrant colors. Perfect for fashion & lifestyle brands.",
    preview: {
      heroStyle: "gradient",
      layout: "grid",
      accent: "#c026d3"
    },
    colors: {
      primary: "#c026d3",
      secondary: "#e879f9",
      background: "#fdf4ff",
      headerBg: "linear-gradient(135deg, #c026d3 0%, #7c3aed 100%)"
    }
  },
  {
    id: "minimal",
    name: "Minimal Chic",
    description: "Clean and elegant design with lots of white space. Great for premium products.",
    preview: {
      heroStyle: "clean",
      layout: "minimal",
      accent: "#171717"
    },
    colors: {
      primary: "#171717",
      secondary: "#525252",
      background: "#fafafa",
      headerBg: "#ffffff"
    }
  },
  {
    id: "dark",
    name: "Bold & Dark",
    description: "Dark theme with bold contrasts. Ideal for tech & electronics stores.",
    preview: {
      heroStyle: "dark",
      layout: "bold",
      accent: "#f97316"
    },
    colors: {
      primary: "#f97316",
      secondary: "#fb923c",
      background: "#0a0a0a",
      headerBg: "#171717"
    }
  },
  {
    id: "organic",
    name: "Organic Shop",
    description: "Natural, earthy tones. Perfect for organic, health & wellness stores.",
    preview: {
      heroStyle: "natural",
      layout: "warm",
      accent: "#65a30d"
    },
    colors: {
      primary: "#65a30d",
      secondary: "#84cc16",
      background: "#fefce8",
      headerBg: "linear-gradient(135deg, #65a30d 0%, #a3e635 100%)"
    }
  },
  {
    id: "boutique",
    name: "Boutique Luxury",
    description: "Sophisticated and elegant. Made for jewelry, luxury & boutique stores.",
    preview: {
      heroStyle: "luxury",
      layout: "elegant",
      accent: "#b45309"
    },
    colors: {
      primary: "#b45309",
      secondary: "#d97706",
      background: "#fffbeb",
      headerBg: "linear-gradient(135deg, #78350f 0%, #b45309 100%)"
    }
  }
];

const StoreBuilder = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { store, createStore, updateStore, loading } = useStore();
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    category: "",
    logo: "",
    banner: "",
    phone: "",
    email: "",
    address: ""
  });

  useEffect(() => {
    if (store) {
      setFormData({
        name: store.name || "",
        slug: store.slug || "",
        description: store.description || "",
        category: store.category || "",
        logo: store.logo || "",
        banner: store.banner || "",
        phone: store.contact?.phone || "",
        email: store.contact?.email || "",
        address: store.contact?.address?.street || ""
      });
      setSelectedTemplate(store.template || "modern");
    }
  }, [store]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "name") {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setFormData((prev) => ({ ...prev, slug }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const template = templates.find(t => t.id === selectedTemplate);
      const storeData = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        category: formData.category,
        logo: formData.logo,
        banner: formData.banner,
        template: selectedTemplate,
        theme: {
          primaryColor: template.colors.primary,
          secondaryColor: template.colors.secondary,
          backgroundColor: template.colors.background,
          textColor: selectedTemplate === 'dark' ? '#ffffff' : '#0f172a'
        },
        contact: {
          phone: formData.phone,
          email: formData.email,
          whatsapp: formData.phone,
          address: { street: formData.address }
        }
      };

      if (store) {
        await updateStore(storeData);
      } else {
        await createStore(storeData);
      }
      alert("Store saved successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save store");
    } finally {
      setSaving(false);
    }
  };

  const copyStoreUrl = () => {
    const url = `${window.location.origin}/store/${formData.slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Get current user plan
  const currentPlanId = user?.subscription?.plan || "free";
  const currentPlan = PLANS.find(p => p.id === currentPlanId) || PLANS[0];
  const isStoreActive = store?.isActive !== false;

  // Handle Preview Site (with toolbar)
  const handlePreview = () => {
    if (store?.slug) {
      window.open(`/store/${store.slug}?preview=true`, '_blank');
    }
  };

  // Handle Open Live Site (without toolbar)
  const handleOpenLiveSite = () => {
    if (store?.slug) {
      window.open(`/store/${store.slug}`, '_blank');
    }
  };

  // Handle Go Live - Check plan first
  const handleGoLive = async () => {
    // Check if user has at least starter plan
    if (currentPlanId === 'free') {
      setShowUpgradeModal(true);
      return;
    }

    setPublishing(true);
    try {
      await updateStore({ ...store, isActive: true });
      alert("🎉 Congratulations! Your store is now LIVE!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to publish store");
    } finally {
      setPublishing(false);
    }
  };

  // Handle Unpublish
  const handleUnpublish = async () => {
    if (window.confirm("Are you sure you want to unpublish your store? Customers won't be able to access it.")) {
      setPublishing(true);
      try {
        await updateStore({ ...store, isActive: false });
        alert("Store unpublished successfully");
      } catch (error) {
        alert(error.response?.data?.message || "Failed to unpublish store");
      } finally {
        setPublishing(false);
      }
    }
  };

  // Template Preview Component
  const TemplatePreview = ({ template, isSelected }) => (
    <div 
      className={`template-card ${isSelected ? 'selected' : ''}`}
      onClick={() => setSelectedTemplate(template.id)}
    >
      {isSelected && (
        <div className="selected-badge">
          <Check size={14} />
          Selected
        </div>
      )}
      
      {/* Mini Preview */}
      <div className={`template-preview template-${template.id}`}>
        {/* Phone Frame */}
        <div className="preview-phone">
          <div className="phone-notch"></div>
          <div className="phone-screen">
            {/* Header */}
            <div className="preview-header" style={{ background: template.colors.headerBg }}>
              <div className="preview-hero-text">
                <div className="preview-badge"></div>
                <div className="preview-title"></div>
                <div className="preview-subtitle"></div>
              </div>
            </div>
            {/* Products */}
            <div className="preview-products" style={{ background: template.colors.background }}>
              <div className="preview-section-title"></div>
              <div className="preview-grid">
                <div className="preview-product" style={{ borderColor: template.colors.primary + '30' }}>
                  <div className="product-img"></div>
                  <div className="product-info">
                    <div className="product-name"></div>
                    <div className="product-price" style={{ background: template.colors.primary }}></div>
                  </div>
                </div>
                <div className="preview-product" style={{ borderColor: template.colors.primary + '30' }}>
                  <div className="product-img"></div>
                  <div className="product-info">
                    <div className="product-name"></div>
                    <div className="product-price" style={{ background: template.colors.primary }}></div>
                  </div>
                </div>
                <div className="preview-product" style={{ borderColor: template.colors.primary + '30' }}>
                  <div className="product-img"></div>
                  <div className="product-info">
                    <div className="product-name"></div>
                    <div className="product-price" style={{ background: template.colors.primary }}></div>
                  </div>
                </div>
                <div className="preview-product" style={{ borderColor: template.colors.primary + '30' }}>
                  <div className="product-img"></div>
                  <div className="product-info">
                    <div className="product-name"></div>
                    <div className="product-price" style={{ background: template.colors.primary }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Template Info */}
      <div className="template-info">
        <h3>{template.name}</h3>
        <p>{template.description}</p>
        <div className="template-colors">
          <span 
            className="color-dot" 
            style={{ background: template.colors.primary }}
            title="Primary Color"
          ></span>
          <span 
            className="color-dot" 
            style={{ background: template.colors.secondary }}
            title="Secondary Color"
          ></span>
          <span 
            className="color-dot" 
            style={{ background: template.colors.background, border: '1px solid #e5e7eb' }}
            title="Background"
          ></span>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading store data...</p>
      </div>
    );
  }

  return (
    <div className="store-builder-page">
      <div className="page-header">
        <div>
          <h1>{store ? "Edit Your Store" : "Create Your Store"}</h1>
          <p>
            {store
              ? "Update your store details and appearance"
              : "Set up your online store in a few simple steps"}
          </p>
        </div>
        {store && (
          <div className="header-actions">
            {/* Store Status Badge */}
            <div className={`store-status-badge ${isStoreActive ? 'live' : 'draft'}`}>
              <span className="status-dot"></span>
              {isStoreActive ? 'Live' : 'Draft'}
            </div>

            {/* Preview Button - Always visible for testing */}
            <Button 
              variant="secondary" 
              icon={Eye}
              onClick={handlePreview}
            >
              Preview
            </Button>

            {/* Go Live / Open Live Site Button */}
            {isStoreActive ? (
              <>
                <Button 
                  variant="primary" 
                  icon={ExternalLink}
                  onClick={handleOpenLiveSite}
                >
                  Open Live Site
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleUnpublish}
                  loading={publishing}
                >
                  Unpublish
                </Button>
              </>
            ) : (
              <Button 
                variant="primary" 
                icon={Rocket}
                onClick={handleGoLive}
                loading={publishing}
              >
                Go Live
              </Button>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Step 1: Choose Template */}
        <div className="builder-step">
          <div className="step-header">
            <div className="step-icon">
              <Layout size={24} />
            </div>
            <div>
              <h2>Choose Your Template</h2>
              <p>Select a design that matches your brand. You can customize colors later.</p>
            </div>
          </div>

          <div className="templates-showcase">
            {templates.map((template) => (
              <TemplatePreview
                key={template.id}
                template={template}
                isSelected={selectedTemplate === template.id}
              />
            ))}
          </div>
        </div>

        {/* Step 2: Store Details */}
        <div className="builder-grid">
          {/* Basic Info */}
          <Card className="builder-section">
            <div className="section-icon">
              <Store size={24} />
            </div>
            <h2>Basic Information</h2>
            <p>Essential details about your store</p>

            <div className="form-fields">
              <Input
                label="Store Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="My Awesome Store"
                required
              />

              <div className="slug-field">
                <Input
                  label="Store URL"
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  placeholder="my-store"
                  required
                />
                <div className="slug-preview">
                  <span className="slug-url">
                    {window.location.origin}/store/{formData.slug || "your-store"}
                  </span>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={copyStoreUrl}
                    disabled={!formData.slug}
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
              </div>

              <div className="input-wrapper">
                <label className="input-label">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell customers about your store..."
                  className="input-field"
                  rows={3}
                />
              </div>

              <div className="input-wrapper">
                <label className="input-label">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Select a category</option>
                  {STORE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Branding */}
          <Card className="builder-section">
            <div className="section-icon">
              <Image size={24} />
            </div>
            <h2>Branding</h2>
            <p>Logo and banner images</p>

            <div className="form-fields">
              <div className="input-group">
                <Input
                  label="Logo URL"
                  name="logo"
                  value={formData.logo}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                />
                <small className="input-hint">
                  Recommended size: 200x200px (Square, PNG with transparent background)
                </small>
              </div>

              <div className="input-group">
                <Input
                  label="Banner Image URL"
                  name="banner"
                  value={formData.banner}
                  onChange={handleChange}
                  placeholder="https://example.com/banner.jpg"
                />
                <small className="input-hint">
                  Recommended size: 1200x400px (Wide banner, JPG or PNG)
                </small>
              </div>

              <div className="image-previews">
                {formData.logo && (
                  <div className="preview-box">
                    <label>
                      Logo Preview
                      <span className="size-info">200x200px recommended</span>
                    </label>
                    <img src={formData.logo} alt="Logo preview" />
                  </div>
                )}
                {formData.banner && (
                  <div className="preview-box preview-banner">
                    <label>
                      Banner Preview
                      <span className="size-info">1200x400px recommended</span>
                    </label>
                    <img src={formData.banner} alt="Banner preview" />
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Contact Info */}
          <Card className="builder-section">
            <div className="section-icon">
              <Globe size={24} />
            </div>
            <h2>Contact Information</h2>
            <p>How customers can reach you</p>

            <div className="form-fields">
              <Input
                label="Phone / WhatsApp"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
              />

              <Input
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="store@example.com"
              />

              <div className="input-wrapper">
                <label className="input-label">Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Your store address..."
                  className="input-field"
                  rows={2}
                />
              </div>
            </div>
          </Card>
        </div>

        <div className="builder-actions">
          <Button
            type="submit"
            variant="primary"
            size="large"
            loading={saving}
            icon={Save}
          >
            {store ? "Save Changes" : "Create Store"}
          </Button>
        </div>
      </form>

      {/* Upgrade Plan Modal */}
      <Modal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Upgrade to Go Live"
        size="medium"
      >
        <div className="upgrade-modal-content">
          <div className="upgrade-modal-icon">
            <Crown size={48} />
          </div>
          <h3>Upgrade Your Plan to Launch</h3>
          <p>
            You're currently on the <strong>Free</strong> plan. 
            To publish your store and start selling, upgrade to a paid plan.
          </p>

          <div className="upgrade-benefits">
            <div className="benefit-item">
              <Check size={18} />
              <span>Make your store live & accessible</span>
            </div>
            <div className="benefit-item">
              <Check size={18} />
              <span>Accept customer orders</span>
            </div>
            <div className="benefit-item">
              <Check size={18} />
              <span>Custom domain support</span>
            </div>
            <div className="benefit-item">
              <Check size={18} />
              <span>Priority customer support</span>
            </div>
          </div>

          <div className="upgrade-modal-plans">
            {PLANS.filter(p => p.id !== 'free').map((plan) => (
              <div key={plan.id} className={`modal-plan-card ${plan.recommended ? 'recommended' : ''}`}>
                {plan.recommended && <span className="plan-tag">Recommended</span>}
                <h4>{plan.name}</h4>
                <p className="plan-price-label">{plan.priceLabel}</p>
                <ul>
                  {plan.features.slice(0, 3).map((feature, idx) => (
                    <li key={idx}><Check size={14} /> {feature}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="upgrade-modal-actions">
            <Button 
              variant="secondary" 
              onClick={() => setShowUpgradeModal(false)}
            >
              Maybe Later
            </Button>
            <Button 
              variant="primary" 
              icon={Rocket}
              onClick={() => {
                setShowUpgradeModal(false);
                navigate('/dashboard/subscription');
              }}
            >
              View Plans & Upgrade
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StoreBuilder;
