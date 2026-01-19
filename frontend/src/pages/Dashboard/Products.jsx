import { useState } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  Image as ImageIcon
} from "lucide-react";
import { useStore } from "../../contexts/StoreContext";
import { Card, Button, Input, Modal } from "../../components/common";
import "./Products.css";

const Products = () => {
  const { products, addProduct, updateProduct, deleteProduct, loading } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    image: "",
    category: "",
    inStock: true
  });

  const filteredProducts = products?.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      // Extract image URL from images array (backend format)
      const imageUrl = product.images && product.images.length > 0 
        ? product.images[0].url 
        : "";
      setFormData({
        name: product.name,
        description: product.description || "",
        price: product.price,
        originalPrice: product.comparePrice || "",
        image: imageUrl,
        category: product.category || "",
        inStock: product.isActive !== false
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: "",
        description: "",
        price: "",
        originalPrice: "",
        image: "",
        category: "",
        inStock: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Format data for backend API
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        comparePrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
        category: formData.category,
        // Convert single image URL to images array format expected by backend
        images: formData.image ? [{ url: formData.image, alt: formData.name, isPrimary: true }] : [],
        inventory: {
          quantity: formData.inStock ? 100 : 0,
          trackInventory: false
        },
        isActive: formData.inStock
      };

      if (editingProduct) {
        await updateProduct(editingProduct._id, productData);
      } else {
        await addProduct(productData);
      }
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(productId);
      } catch (error) {
        alert("Failed to delete product");
      }
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>Manage your store products ({products?.length || 0} items)</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => openModal()}>
          Add Product
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="products-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <Card className="empty-products">
          <div className="empty-state">
            <Package size={64} />
            <h3>{searchTerm ? "No products found" : "No products yet"}</h3>
            <p>
              {searchTerm
                ? "Try a different search term"
                : "Add your first product to start selling"}
            </p>
            {!searchTerm && (
              <Button variant="primary" icon={Plus} onClick={() => openModal()}>
                Add Your First Product
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <Card key={product._id} className="product-card">
              <div className="product-image">
                {product.images && product.images.length > 0 && product.images[0].url ? (
                  <img src={product.images[0].url} alt={product.name} />
                ) : (
                  <div className="image-placeholder">
                    <ImageIcon size={32} />
                  </div>
                )}
                {!product.isActive && (
                  <span className="out-of-stock-badge">Out of Stock</span>
                )}
              </div>
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <div className="product-pricing">
                  <span className="product-price">₹{product.price}</span>
                  {product.comparePrice && (
                    <span className="product-original-price">
                      ₹{product.comparePrice}
                    </span>
                  )}
                </div>
              </div>
              <div className="product-actions">
                <button
                  className="action-btn edit-btn"
                  onClick={() => openModal(product)}
                >
                  <Edit2 size={16} />
                </button>
                <button
                  className="action-btn delete-btn"
                  onClick={() => handleDelete(product._id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingProduct ? "Edit Product" : "Add New Product"}
        size="medium"
      >
        <form onSubmit={handleSubmit} className="product-form">
          <Input
            label="Product Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter product name"
            required
          />

          <div className="input-wrapper">
            <label className="input-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your product..."
              className="input-field"
              rows={3}
            />
          </div>

          <div className="form-row">
            <Input
              label="Selling Price (₹)"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              placeholder="499"
              required
            />
            <Input
              label="Original Price (₹)"
              name="originalPrice"
              type="number"
              value={formData.originalPrice}
              onChange={handleChange}
              placeholder="699 (optional)"
            />
          </div>

          <Input
            label="Image URL"
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="https://example.com/product.jpg"
          />

          {formData.image && (
            <div className="image-preview">
              <img src={formData.image} alt="Product preview" />
            </div>
          )}

          <Input
            label="Category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            placeholder="e.g., Electronics, Clothing"
          />

          <label className="stock-checkbox">
            <input
              type="checkbox"
              name="inStock"
              checked={formData.inStock}
              onChange={handleChange}
            />
            <span>In Stock</span>
          </label>

          <div className="modal-actions">
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editingProduct ? "Save Changes" : "Add Product"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Products;

