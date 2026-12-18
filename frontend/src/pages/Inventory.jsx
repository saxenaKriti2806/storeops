
import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  Search,
  Plus,
  Pencil,
  X,
  RefreshCw,
  AlertTriangle,
  PackageCheck,
  Warehouse,
  TrendingDown,
} from "lucide-react";
import { API } from "../api";

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const initialForm = {
    storeId: "",
    productId: "",
    stockQuantity: "",
    reorderLevel: "",
  };

  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API}/inventory`);

      if (!response.ok) {
        throw new Error("Failed to fetch inventory");
      }

      const data = await response.json();
      setInventory(data);
      setError("");
    } catch (err) {
      setError("Unable to load inventory. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const getStatus = (item) => {
    const quantity = Number(item.stockQuantity);
    const reorder = Number(item.reorderLevel);

    if (quantity <= 0) return "Out of Stock";
    if (quantity <= reorder) return "Low Stock";
    return "In Stock";
  };

  const stats = useMemo(() => {
    const totalUnits = inventory.reduce(
      (sum, item) => sum + Number(item.stockQuantity || 0),
      0
    );

    return {
      records: inventory.length,
      units: totalUnits,
      lowStock: inventory.filter(
        (item) => getStatus(item) === "Low Stock"
      ).length,
      outOfStock: inventory.filter(
        (item) => getStatus(item) === "Out of Stock"
      ).length,
    };
  }, [inventory]);

  const filteredInventory = inventory.filter((item) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      String(item.product?.name || "").toLowerCase().includes(search) ||
      String(item.store?.name || "").toLowerCase().includes(search) ||
      String(item.id).includes(search);

    const status = getStatus(item);
    const matchesStatus =
      filterStatus === "All" || status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      storeId: item.store?.id ?? "",
      productId: item.product?.id ?? "",
      stockQuantity: item.stockQuantity,
      reorderLevel: item.reorderLevel,
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const url = editingId
        ? `${API}/inventory/${editingId}`
        : `${API}/inventory/stores/${formData.storeId}/products/${formData.productId}`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stockQuantity: Number(formData.stockQuantity),
          reorderLevel: Number(formData.reorderLevel),
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save inventory");
      }

      handleCancel();
      await fetchInventory();

      alert(
        editingId
          ? "Inventory updated successfully!"
          : "Inventory added successfully!"
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-content inventory-page">
      <div className="inventory-header">
        <div>
          <div className="inventory-eyebrow">
            <Boxes size={15} />
            INVENTORY MANAGEMENT
          </div>
          <h1>Inventory</h1>
          <p>Monitor stock levels and keep every store running smoothly.</p>
        </div>

        <div className="inventory-header-actions">
          <button
            className="inventory-refresh-btn"
            onClick={fetchInventory}
            disabled={loading}
            title="Refresh inventory"
          >
            <RefreshCw size={16} className={loading ? "inventory-spinning" : ""} />
          </button>

          <button
            className="inventory-add-btn"
            onClick={showForm ? handleCancel : () => setShowForm(true)}
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Close Form" : "Add Inventory"}
          </button>
        </div>
      </div>

      <div className="inventory-stats-grid">
        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <span>Total Records</span>
            <div className="inventory-stat-icon teal">
              <Warehouse size={19} />
            </div>
          </div>
          <h2>{stats.records}</h2>
          <p>Inventory entries across stores</p>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <span>Total Stock Units</span>
            <div className="inventory-stat-icon blue">
              <Boxes size={19} />
            </div>
          </div>
          <h2>{stats.units.toLocaleString("en-IN")}</h2>
          <p>Units currently available</p>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <span>Low Stock</span>
            <div className="inventory-stat-icon amber">
              <TrendingDown size={19} />
            </div>
          </div>
          <h2>{stats.lowStock}</h2>
          <p>Items at or below reorder level</p>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <span>Out of Stock</span>
            <div className="inventory-stat-icon red">
              <AlertTriangle size={19} />
            </div>
          </div>
          <h2>{stats.outOfStock}</h2>
          <p>Items requiring replenishment</p>
        </div>
      </div>

      {showForm && (
        <div className="inventory-form-card">
          <div className="inventory-form-heading">
            <div>
              <h2>{editingId ? "Update Inventory" : "Add Inventory"}</h2>
              <p>
                {editingId
                  ? "Update stock information for this record."
                  : "Create a new inventory record for a store and product."}
              </p>
            </div>
            <button className="inventory-close-btn" onClick={handleCancel}>
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="inventory-form">
            {!editingId && (
              <>
                <div className="inventory-field">
                  <label>Store ID</label>
                  <input
                    name="storeId"
                    type="number"
                    min="1"
                    placeholder="Enter store ID"
                    value={formData.storeId}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="inventory-field">
                  <label>Product ID</label>
                  <input
                    name="productId"
                    type="number"
                    min="1"
                    placeholder="Enter product ID"
                    value={formData.productId}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            <div className="inventory-field">
              <label>Stock Quantity</label>
              <input
                name="stockQuantity"
                type="number"
                min="0"
                placeholder="Enter available units"
                value={formData.stockQuantity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <label>Reorder Level</label>
              <input
                name="reorderLevel"
                type="number"
                min="0"
                placeholder="Enter reorder threshold"
                value={formData.reorderLevel}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-form-actions">
              <button
                type="button"
                className="inventory-cancel-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inventory-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Update Record" : "Save Inventory"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="inventory-table-card">
        <div className="inventory-table-heading">
          <div>
            <h2>Stock Overview</h2>
            <p>Inventory records and current stock health</p>
          </div>
          <span className="inventory-record-count">
            {filteredInventory.length} records
          </span>
        </div>

        <div className="inventory-toolbar">
          <div className="inventory-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search product, store or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="inventory-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        {error ? (
          <div className="inventory-message inventory-error">
            <AlertTriangle size={19} />
            <span>{error}</span>
            <button onClick={fetchInventory}>Try again</button>
          </div>
        ) : loading ? (
          <div className="inventory-message">
            <RefreshCw size={19} className="inventory-spinning" />
            Loading inventory...
          </div>
        ) : (
          <div className="inventory-table-wrap">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>STORE</th>
                  <th>AVAILABLE STOCK</th>
                  <th>REORDER LEVEL</th>
                  <th>STOCK HEALTH</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => {
                  const status = getStatus(item);
                  const quantity = Number(item.stockQuantity);
                  const reorder = Number(item.reorderLevel);
                  const percentage =
                    reorder > 0
                      ? Math.min((quantity / (reorder * 2)) * 100, 100)
                      : quantity > 0 ? 100 : 0;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="inventory-product-cell">
                          <div className="inventory-product-icon">
                            <PackageCheck size={18} />
                          </div>
                          <div>
                            <strong>{item.product?.name || "Unknown Product"}</strong>
                            <span>Inventory #{item.id}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="inventory-store-name">
                          {item.store?.name || "Unknown Store"}
                        </span>
                      </td>

                      <td>
                        <strong className="inventory-quantity">
                          {quantity.toLocaleString("en-IN")}
                        </strong>
                        <span className="inventory-unit-label"> units</span>
                      </td>

                      <td>{reorder.toLocaleString("en-IN")} units</td>

                      <td>
                        <div className="inventory-health-cell">
                          <span className={`inventory-status ${status.toLowerCase().replaceAll(" ", "-")}`}>
                            <span />
                            {status}
                          </span>
                          <div className="inventory-progress">
                            <div
                              className={`inventory-progress-fill ${status.toLowerCase().replaceAll(" ", "-")}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <button
                          className="inventory-edit-btn"
                          onClick={() => handleEdit(item)}
                          title="Edit inventory"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredInventory.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className="inventory-empty">
                        <Boxes size={30} />
                        <strong>No inventory records found</strong>
                        <span>
                          Try changing your search or status filter.
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Inventory;
