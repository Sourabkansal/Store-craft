import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Tag,
  Calendar,
  Percent,
  DollarSign,
  X,
  Check
} from "lucide-react";
import { useStore } from "../../contexts/StoreContext";
import { Card, Button, Input, Modal } from "../../components/common";
import { couponAPI } from "../../utils/api";
import "./Coupons.css";

const Coupons = () => {
  const { store } = useStore();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    type: "percentage",
    value: "",
    minPurchaseAmount: "",
    maxDiscountAmount: "",
    usageLimit: "",
    validFrom: new Date().toISOString().split('T')[0],
    validUntil: "",
    description: "",
    isActive: true
  });

  useEffect(() => {
    fetchCoupons();
  }, [store]);

  const fetchCoupons = async () => {
    if (!store) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await couponAPI.getCoupons();
      setCoupons(response.data.coupons || []);
    } catch (err) {
      console.error("Error fetching coupons:", err);
      alert("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const openModal = (coupon = null) => {
    if (coupon) {
      setEditingCoupon(coupon);
      const validFrom = new Date(coupon.validFrom).toISOString().split('T')[0];
      const validUntil = new Date(coupon.validUntil).toISOString().split('T')[0];
      setFormData({
        code: coupon.code,
        type: coupon.type,
        value: coupon.value.toString(),
        minPurchaseAmount: coupon.minPurchaseAmount?.toString() || "",
        maxDiscountAmount: coupon.maxDiscountAmount?.toString() || "",
        usageLimit: coupon.usageLimit?.toString() || "",
        validFrom,
        validUntil,
        description: coupon.description || "",
        isActive: coupon.isActive
      });
    } else {
      setEditingCoupon(null);
      setFormData({
        code: "",
        type: "percentage",
        value: "",
        minPurchaseAmount: "",
        maxDiscountAmount: "",
        usageLimit: "",
        validFrom: new Date().toISOString().split('T')[0],
        validUntil: "",
        description: "",
        isActive: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCoupon(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const submitData = {
        ...formData,
        value: parseFloat(formData.value),
        minPurchaseAmount: formData.minPurchaseAmount ? parseFloat(formData.minPurchaseAmount) : 0,
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        validFrom: new Date(formData.validFrom),
        validUntil: new Date(formData.validUntil)
      };

      if (editingCoupon) {
        await couponAPI.updateCoupon(editingCoupon._id, submitData);
        alert("Coupon updated successfully!");
      } else {
        await couponAPI.createCoupon(submitData);
        alert("Coupon created successfully!");
      }

      closeModal();
      fetchCoupons();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save coupon");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    try {
      await couponAPI.deleteCoupon(id);
      alert("Coupon deleted successfully!");
      fetchCoupons();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete coupon");
    }
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(new Date(dateString));
  };

  const isExpired = (validUntil) => {
    return new Date(validUntil) < new Date();
  };

  const isUpcoming = (validFrom) => {
    return new Date(validFrom) > new Date();
  };

  if (!store) {
    return (
      <div className="coupons-page">
        <div className="empty-state">
          <Tag size={48} />
          <h3>No Store Found</h3>
          <p>Please create a store first to manage coupons</p>
        </div>
      </div>
    );
  }

  return (
    <div className="coupons-page">
      <div className="page-header">
        <div>
          <h1>Coupons & Discounts</h1>
          <p>Create and manage discount coupons for your store</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => openModal()}>
          Create Coupon
        </Button>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Loading coupons...</p>
        </div>
      ) : (
        <>
          <div className="coupons-toolbar">
            <div className="search-box">
              <Search size={18} />
              <Input
                type="text"
                placeholder="Search coupons..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {filteredCoupons.length === 0 ? (
            <Card className="empty-state-card">
              <Tag size={48} />
              <h3>No coupons found</h3>
              <p>
                {searchTerm
                  ? "No coupons match your search"
                  : "Create your first coupon to offer discounts to customers"}
              </p>
              {!searchTerm && (
                <Button variant="primary" icon={Plus} onClick={() => openModal()}>
                  Create Coupon
                </Button>
              )}
            </Card>
          ) : (
            <div className="coupons-grid">
              {filteredCoupons.map((coupon) => {
                const expired = isExpired(coupon.validUntil);
                const upcoming = isUpcoming(coupon.validFrom);
                const usedUp = coupon.usageLimit && coupon.usedCount >= coupon.usageLimit;

                return (
                  <Card key={coupon._id} className={`coupon-card ${!coupon.isActive || expired || usedUp ? "inactive" : ""}`}>
                    <div className="coupon-header">
                      <div className="coupon-code">
                        <Tag size={18} />
                        <span>{coupon.code}</span>
                      </div>
                      <div className="coupon-actions">
                        <button
                          className="icon-btn"
                          onClick={() => openModal(coupon)}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="icon-btn danger"
                          onClick={() => handleDelete(coupon._id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="coupon-discount">
                      {coupon.type === "percentage" ? (
                        <>
                          <Percent size={24} />
                          <span className="discount-value">{coupon.value}%</span>
                          <span className="discount-off">OFF</span>
                        </>
                      ) : (
                        <>
                          <DollarSign size={24} />
                          <span className="discount-value">₹{coupon.value}</span>
                          <span className="discount-off">OFF</span>
                        </>
                      )}
                    </div>

                    {coupon.description && (
                      <p className="coupon-description">{coupon.description}</p>
                    )}

                    <div className="coupon-details">
                      <div className="detail-item">
                        <Calendar size={14} />
                        <span>Valid until: {formatDate(coupon.validUntil)}</span>
                      </div>
                      {coupon.minPurchaseAmount > 0 && (
                        <div className="detail-item">
                          <span>Min. purchase: ₹{coupon.minPurchaseAmount}</span>
                        </div>
                      )}
                      {coupon.usageLimit && (
                        <div className="detail-item">
                          <span>
                            Usage: {coupon.usedCount}/{coupon.usageLimit}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="coupon-status">
                      {!coupon.isActive && (
                        <span className="status-badge inactive">Inactive</span>
                      )}
                      {expired && <span className="status-badge expired">Expired</span>}
                      {upcoming && <span className="status-badge upcoming">Upcoming</span>}
                      {usedUp && <span className="status-badge used-up">Used Up</span>}
                      {coupon.isActive && !expired && !upcoming && !usedUp && (
                        <span className="status-badge active">
                          <Check size={14} />
                          Active
                        </span>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingCoupon ? "Edit Coupon" : "Create Coupon"}
      >
        <form onSubmit={handleSubmit} className="coupon-form">
          <div className="form-row">
            <div className="form-group">
              <label>Coupon Code *</label>
              <Input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="e.g., SAVE20"
                required
                disabled={!!editingCoupon}
              />
              {editingCoupon && (
                <small>Coupon code cannot be changed after creation</small>
              )}
            </div>

            <div className="form-group">
              <label>Discount Type *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="form-select"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Discount Value *</label>
              <Input
                type="number"
                name="value"
                value={formData.value}
                onChange={handleChange}
                placeholder={formData.type === "percentage" ? "e.g., 20" : "e.g., 100"}
                required
                min="0"
                max={formData.type === "percentage" ? "100" : undefined}
              />
              {formData.type === "percentage" && (
                <small>Value must be between 0 and 100</small>
              )}
            </div>

            <div className="form-group">
              <label>Minimum Purchase Amount (₹)</label>
              <Input
                type="number"
                name="minPurchaseAmount"
                value={formData.minPurchaseAmount}
                onChange={handleChange}
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          {formData.type === "percentage" && (
            <div className="form-group">
              <label>Maximum Discount Amount (₹)</label>
              <Input
                type="number"
                name="maxDiscountAmount"
                value={formData.maxDiscountAmount}
                onChange={handleChange}
                placeholder="No limit"
                min="0"
              />
              <small>Leave empty for no maximum limit</small>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Usage Limit</label>
              <Input
                type="number"
                name="usageLimit"
                value={formData.usageLimit}
                onChange={handleChange}
                placeholder="No limit"
                min="0"
              />
              <small>Leave empty for unlimited usage</small>
            </div>

            <div className="form-group">
              <label>Valid From *</label>
              <Input
                type="date"
                name="validFrom"
                value={formData.validFrom}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Valid Until *</label>
            <Input
              type="date"
              name="validUntil"
              value={formData.validUntil}
              onChange={handleChange}
              required
              min={formData.validFrom}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Optional description for the coupon"
              rows="3"
              className="form-textarea"
              maxLength={500}
            />
            <small>{formData.description.length}/500 characters</small>
          </div>

          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              <span>Active (coupon can be used)</span>
            </label>
          </div>

          <div className="form-actions">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving..." : editingCoupon ? "Update Coupon" : "Create Coupon"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Coupons;
