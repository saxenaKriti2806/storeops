
import { useEffect, useMemo, useState } from "react";
import {
  Store,
  Plus,
  Search,
  Pencil,
  X,
  RefreshCw,
  MapPin,
  Building2,
  CheckCircle2,
  Ban,
  AlertTriangle,
  Power,
} from "lucide-react";
import { API } from "../api";

function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [saving, setSaving] = useState(false);

  const initialForm = {
    storeCode: "",
    name: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  };

  const [formData, setFormData] = useState(initialForm);

  // Fetch all stores
  const fetchStores = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/stores`);

      if (!response.ok) {
        throw new Error("Failed to fetch stores");
      }

      const data = await response.json();
      setStores(data);
      setError("");
    } catch (err) {
      setError("Unable to load stores. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // Store statistics
  const stats = useMemo(() => ({
    total: stores.length,
    active: stores.filter((store) => store.active).length,
    inactive: stores.filter((store) => !store.active).length,
    cities: new Set(
      stores.map((store) => store.city).filter(Boolean)
    ).size,
  }), [stores]);

  // Search and filter
  const filteredStores = stores.filter((store) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      String(store.name || "").toLowerCase().includes(search) ||
      String(store.storeCode || "").toLowerCase().includes(search) ||
      String(store.city || "").toLowerCase().includes(search) ||
      String(store.state || "").toLowerCase().includes(search) ||
      String(store.pincode || "").includes(search);

    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Active" && store.active) ||
      (filterStatus === "Inactive" && !store.active);

    return matchesSearch && matchesStatus;
  });

  // Form input handling
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Edit store
  const handleEdit = (store) => {
    setEditingId(store.id);

    setFormData({
      storeCode: store.storeCode || "",
      name: store.name || "",
      address: store.address || "",
      city: store.city || "",
      state: store.state || "",
      pincode: store.pincode || "",
    });

    setShowForm(true);
  };

  // Close and reset form
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  // Add or update store
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(
        editingId
          ? `${API}/stores/${editingId}`
          : `${API}/stores`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save store");
      }

      const wasEditing = Boolean(editingId);

      handleCancel();
      await fetchStores();

      alert(
        wasEditing
          ? "Store updated successfully!"
          : "Store added successfully!"
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Deactivate store
  const handleDeactivate = async (id) => {
    if (!window.confirm("Are you sure you want to deactivate this store?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/stores/${id}/deactivate`,
        { method: "PATCH" }
      );

      if (!response.ok) {
        throw new Error("Unable to deactivate store");
      }

      await fetchStores();
      alert("Store deactivated successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  // Activate store
  const handleActivate = async (id) => {
    if (!window.confirm("Are you sure you want to activate this store?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/stores/${id}/activate`,
        { method: "PATCH" }
      );

      if (!response.ok) {
        throw new Error("Unable to activate store");
      }

      await fetchStores();
      alert("Store activated successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="dashboard-content stores-page">
      {/* Header */}
      <div className="stores-header">
        <div>
          <div className="stores-eyebrow">
            <Store size={15} />
            STORE MANAGEMENT
          </div>

          <h1>Stores</h1>
          <p>
            Manage locations, monitor store activity and organize your network.
          </p>
        </div>

        <div className="stores-header-actions">
          <button
            className="stores-refresh-btn"
            onClick={fetchStores}
            disabled={loading}
            title="Refresh stores"
          >
            <RefreshCw
              size={16}
              className={loading ? "stores-spinning" : ""}
            />
          </button>

          <button
            className="stores-add-btn"
            onClick={showForm ? handleCancel : () => setShowForm(true)}
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Close Form" : "Add Store"}
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="stores-stats-grid">
        <div className="stores-stat-card">
          <div className="stores-stat-top">
            <span>Total Stores</span>
            <div className="stores-stat-icon teal">
              <Store size={19} />
            </div>
          </div>
          <h2>{stats.total}</h2>
          <p>Registered store locations</p>
        </div>

        <div className="stores-stat-card">
          <div className="stores-stat-top">
            <span>Active Stores</span>
            <div className="stores-stat-icon green">
              <CheckCircle2 size={19} />
            </div>
          </div>
          <h2>{stats.active}</h2>
          <p>Currently operational stores</p>
        </div>

        <div className="stores-stat-card">
          <div className="stores-stat-top">
            <span>Inactive Stores</span>
            <div className="stores-stat-icon red">
              <Ban size={19} />
            </div>
          </div>
          <h2>{stats.inactive}</h2>
          <p>Deactivated locations</p>
        </div>

        <div className="stores-stat-card">
          <div className="stores-stat-top">
            <span>Cities Covered</span>
            <div className="stores-stat-icon blue">
              <MapPin size={19} />
            </div>
          </div>
          <h2>{stats.cities}</h2>
          <p>Unique operating cities</p>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="stores-form-card">
          <div className="stores-form-heading">
            <div>
              <h2>
                {editingId ? "Edit Store Details" : "Register New Store"}
              </h2>
              <p>
                {editingId
                  ? "Update the information for this store location."
                  : "Enter the details to add a new location to your network."}
              </p>
            </div>

            <button className="stores-close-btn" onClick={handleCancel}>
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="stores-form">
            <div className="stores-field">
              <label>Store Code</label>
              <input
                name="storeCode"
                placeholder="e.g. STR-001"
                value={formData.storeCode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="stores-field">
              <label>Store Name</label>
              <input
                name="name"
                placeholder="Enter store name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="stores-field stores-full-width">
              <label>Full Address</label>
              <input
                name="address"
                placeholder="Enter complete store address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="stores-field">
              <label>City</label>
              <input
                name="city"
                placeholder="Enter city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="stores-field">
              <label>State</label>
              <input
                name="state"
                placeholder="Enter state"
                value={formData.state}
                onChange={handleChange}
                required
              />
            </div>

            <div className="stores-field">
              <label>Pincode</label>
              <input
                name="pincode"
                placeholder="Enter pincode"
                value={formData.pincode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="stores-form-actions">
              <button
                type="button"
                className="stores-cancel-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="stores-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Store"
                    : "Create Store"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Store Directory */}
      <div className="stores-table-card">
        <div className="stores-table-heading">
          <div>
            <h2>Store Directory</h2>
            <p>All registered locations and their current status</p>
          </div>

          <span className="stores-record-count">
            {filteredStores.length} stores
          </span>
        </div>

        {/* Search and Filter */}
        <div className="stores-toolbar">
          <div className="stores-search">
            <Search size={17} />
            <input
              placeholder="Search store, code, city or pincode..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="stores-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Loading / Error / Table */}
        {error ? (
          <div className="stores-message stores-error">
            <AlertTriangle size={19} />
            <span>{error}</span>
            <button onClick={fetchStores}>Try again</button>
          </div>
        ) : loading ? (
          <div className="stores-message">
            <RefreshCw size={19} className="stores-spinning" />
            Loading stores...
          </div>
        ) : (
          <div className="stores-table-wrap">
            <table className="stores-table">
              <thead>
                <tr>
                  <th>STORE</th>
                  <th>STORE CODE</th>
                  <th>LOCATION</th>
                  <th>PINCODE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredStores.map((store) => (
                  <tr key={store.id}>
                    <td>
                      <div className="stores-name-cell">
                        <div className="stores-avatar">
                          <Building2 size={18} />
                        </div>
                        <div>
                          <strong>{store.name}</strong>
                          <span>Store #{store.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="stores-code">
                        {store.storeCode}
                      </span>
                    </td>

                    <td>
                      <div className="stores-location-cell">
                        <span>
                          {store.city}, {store.state}
                        </span>
                        <small>{store.address}</small>
                      </div>
                    </td>

                    <td>{store.pincode}</td>

                    <td>
                      <span
                        className={`stores-status ${
                          store.active ? "active" : "inactive"
                        }`}
                      >
                        <span />
                        {store.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="stores-row-actions">
                        <button
                          className="stores-edit-btn"
                          onClick={() => handleEdit(store)}
                          disabled={!store.active}
                          title={
                            store.active
                              ? "Edit store"
                              : "Inactive stores cannot be edited"
                          }
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        {store.active ? (
                          <button
                            className="stores-deactivate-btn"
                            onClick={() => handleDeactivate(store.id)}
                            title="Deactivate store"
                          >
                            <Power size={14} />
                          </button>
                        ) : (
                          <button
                            className="stores-activate-btn"
                            onClick={() => handleActivate(store.id)}
                            title="Activate store"
                          >
                            <CheckCircle2 size={14} />
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredStores.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className="stores-empty">
                        <Store size={30} />
                        <strong>No stores found</strong>
                        <span>
                          Try adjusting your search or status filter.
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

export default Stores;
