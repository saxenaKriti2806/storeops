
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Boxes,
  IndianRupee,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { API } from "../api";

const initialForm = {
  name: "",
  description: "",
  sku: "",
  price: "",
  quantity: "",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API}/products`);
      if (!response.ok) throw new Error("Failed to fetch products.");
      const data = await response.json();

      // Support both a plain array and common paginated/API response shapes.
      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : Array.isArray(data?.products)
            ? data.products
            : Array.isArray(data?.data)
              ? data.data
              : [];

      setProducts(productList);
      setError("");
    } catch (err) {
      setError("Unable to load products. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const normalize = (value) =>
      String(value ?? "")
        .normalize("NFD")
        .replace(/[\\u0300-\\u036f]/g, "")
        .toLowerCase()
        .trim();

    const query = normalize(searchTerm);
    if (!query) return products;

    return products.filter((product) => {
      // Handle the field names used by both the Product and Inventory APIs.
      const searchableValues = [
        product.name,
        product.productName,
        product.sku,
        product.description,
        product.id,
        product.productId,
      ];

      return searchableValues.some(
        (value) => value != null && normalize(value).includes(query)
      );
    });
  }, [products, searchTerm]);

  const totalValue = products.reduce(
    (sum, product) =>
      sum + Number(product.price || 0) * Number(product.quantity || 0),
    0
  );

  const totalUnits = products.reduce(
    (sum, product) => sum + Number(product.quantity || 0),
    0
  );

  const lowStockCount = products.filter(
    (product) => Number(product.quantity || 0) > 0 && Number(product.quantity) <= 10
  ).length;

  const outOfStockCount = products.filter(
    (product) => Number(product.quantity || 0) === 0
  ).length;

  const handleChange = (e) => {
    setFormData((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name || "",
      description: product.description || "",
      sku: product.sku || "",
      price: product.price ?? "",
      quantity: product.quantity ?? "",
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const response = await fetch(`${API}/products/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Could not delete product.");

      await fetchProducts();
      window.alert("Product deleted successfully!");
    } catch (err) {
      window.alert(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const url = editingId
        ? `${API}/products/${editingId}`
        : `${API}/products`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          quantity: Number(formData.quantity),
        }),
      });

      if (!response.ok) {
        throw new Error(editingId ? "Could not update product." : "Could not add product.");
      }

      const wasEditing = Boolean(editingId);
      handleCancel();
      await fetchProducts();
      window.alert(wasEditing ? "Product updated successfully!" : "Product added successfully!");
    } catch (err) {
      window.alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-content products-page">
      <div className="products-page-heading">
        <div>
          <span className="products-eyebrow">CATALOG MANAGEMENT</span>
          <h1>Products</h1>
          <p>Manage your product catalog, pricing and stock levels.</p>
        </div>

        <button className="products-add-btn" onClick={showForm ? handleCancel : openAddForm}>
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close form" : "Add product"}
        </button>
      </div>

      <div className="products-stats-grid">
        <div className="products-stat-card">
          <div className="products-stat-icon teal"><Package size={20} /></div>
          <div>
            <span>Total products</span>
            <strong>{products.length}</strong>
            <small>Products in your catalog</small>
          </div>
        </div>

        <div className="products-stat-card">
          <div className="products-stat-icon blue"><Boxes size={20} /></div>
          <div>
            <span>Total units</span>
            <strong>{totalUnits.toLocaleString("en-IN")}</strong>
            <small>Across all products</small>
          </div>
        </div>

        <div className="products-stat-card">
          <div className="products-stat-icon cyan"><IndianRupee size={20} /></div>
          <div>
            <span>Inventory value</span>
            <strong>₹{totalValue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</strong>
            <small>Based on current quantity</small>
          </div>
        </div>

        <div className="products-stat-card">
          <div className="products-stat-icon amber"><AlertTriangle size={20} /></div>
          <div>
            <span>Stock attention</span>
            <strong>{lowStockCount + outOfStockCount}</strong>
            <small>{lowStockCount} low · {outOfStockCount} out of stock</small>
          </div>
        </div>
      </div>

      {showForm && (
        <section className="products-form-panel">
          <div className="products-form-heading">
            <div>
              <span className="products-eyebrow">{editingId ? "UPDATE CATALOG" : "NEW CATALOG ITEM"}</span>
              <h2>{editingId ? "Edit product" : "Add a product"}</h2>
              <p>Enter the product details below.</p>
            </div>
            <button type="button" className="products-close-btn" onClick={handleCancel} aria-label="Close form">
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="products-form">
            <label>
              Product name
              <input name="name" placeholder="e.g. Wireless Mouse" value={formData.name} onChange={handleChange} required />
            </label>

            <label>
              SKU
              <input name="sku" placeholder="e.g. INV-MOUSE-001" value={formData.sku} onChange={handleChange} required />
            </label>

            <label className="products-form-wide">
              Description
              <input name="description" placeholder="Short product description" value={formData.description} onChange={handleChange} />
            </label>

            <label>
              Price (₹)
              <input name="price" type="number" min="0.01" step="0.01" placeholder="0.00" value={formData.price} onChange={handleChange} required />
            </label>

            <label>
              Quantity
              <input name="quantity" type="number" min="0" step="1" placeholder="0" value={formData.quantity} onChange={handleChange} required />
            </label>

            <div className="products-form-actions">
              <button type="button" className="products-secondary-btn" onClick={handleCancel}>Cancel</button>
              <button type="submit" className="products-add-btn" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update product" : "Save product"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="products-table-panel">
        <div className="products-table-heading">
          <div>
            <h2>Product inventory</h2>
            <p>{filteredProducts.length} of {products.length} products</p>
          </div>

          <div className="products-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="products-state">
            <RefreshCw className="products-spinner" size={22} />
            <span>Loading products...</span>
          </div>
        ) : error ? (
          <div className="products-state products-error">
            <AlertTriangle size={22} />
            <span>{error}</span>
            <button className="products-secondary-btn" onClick={fetchProducts}>Try again</button>
          </div>
        ) : (
          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>SKU</th>
                  <th>PRICE</th>
                  <th>QUANTITY</th>
                  <th>STOCK STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const quantity = Number(product.quantity || 0);
                  const status = quantity === 0 ? "Out of stock" : quantity <= 10 ? "Low stock" : "In stock";
                  const statusClass = quantity === 0 ? "out" : quantity <= 10 ? "low" : "in";

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="products-name-cell">
                          <div className="products-item-icon"><Package size={18} /></div>
                          <div>
                            <strong>{product.name}</strong>
                            <small>{product.description || "No description added"}</small>
                          </div>
                        </div>
                      </td>
                      <td><span className="products-sku">{product.sku}</span></td>
                      <td className="products-price">₹{Number(product.price || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      <td>{quantity.toLocaleString("en-IN")}</td>
                      <td><span className={`products-status ${statusClass}`}><i />{status}</span></td>
                      <td>
                        <div className="products-actions">
                          <button type="button" onClick={() => handleEdit(product)} aria-label={`Edit ${product.name}`} title="Edit">
                            <Pencil size={16} />
                          </button>
                          <button type="button" className="delete" onClick={() => handleDelete(product.id)} aria-label={`Delete ${product.name}`} title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="6" className="products-empty">
                      <Package size={28} />
                      <strong>{searchTerm ? "No matching products" : "No products yet"}</strong>
                      <span>{searchTerm ? "Try another product name or SKU." : "Add your first product to get started."}</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Products;
