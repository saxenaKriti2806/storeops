
import { useEffect, useState } from "react";

function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    storeCode: "",
    name: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchStores = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/stores");

      if (!response.ok) {
        throw new Error("Failed to fetch stores");
      }

      const data = await response.json();
      setStores(data);
      setError("");
    } catch (err) {
      setError("Unable to load stores.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (store) => {
    setEditingId(store.id);

    setFormData({
      storeCode: store.storeCode,
      name: store.name,
      address: store.address,
      city: store.city,
      state: store.state,
      pincode: store.pincode,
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

    try {
      const response = await fetch(
        editingId
          ? `http://localhost:8080/api/stores/${editingId}`
          : "http://localhost:8080/api/stores",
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
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm("Are you sure you want to deactivate this store?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/stores/${id}/deactivate`,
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

  if (loading) {
    return <div className="dashboard-content">Loading stores...</div>;
  }

  if (error) {
    return <div className="dashboard-content">{error}</div>;
  }

  return (
    <div className="dashboard-content">
      <div className="products-header">
        <div>
          <h1>Stores</h1>
          <p>Manage your store locations and details.</p>
        </div>

        <button
          onClick={showForm ? handleCancel : () => setShowForm(true)}
        >
          {showForm ? "Cancel" : "+ Add Store"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="product-form">
          <input
            name="storeCode"
            placeholder="Store Code"
            value={formData.storeCode}
            onChange={handleChange}
            required
          />

          <input
            name="name"
            placeholder="Store Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            name="address"
            placeholder="Address"
            value={formData.address}
            onChange={handleChange}
            required
          />

          <input
            name="city"
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
            required
          />

          <input
            name="state"
            placeholder="State"
            value={formData.state}
            onChange={handleChange}
            required
          />

          <input
            name="pincode"
            placeholder="Pincode"
            value={formData.pincode}
            onChange={handleChange}
            required
          />

          <button type="submit">
            {editingId ? "Update Store" : "Save Store"}
          </button>
        </form>
      )}

      <div className="dashboard-section">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Store Code</th>
              <th>Store Name</th>
              <th>City</th>
              <th>State</th>
              <th>Pincode</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.id}</td>
                <td>{store.storeCode}</td>
                <td>{store.name}</td>
                <td>{store.city}</td>
                <td>{store.state}</td>
                <td>{store.pincode}</td>
                <td>
                  <span
                    style={{
                      color: store.active ? "#16a34a" : "#dc2626",
                      fontWeight: 600,
                    }}
                  >
                    {store.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <button
                    onClick={() => handleEdit(store)}
                    disabled={!store.active}
                  >
                    Edit
                  </button>

                  {store.active && (
                    <button onClick={() => handleDeactivate(store.id)}>
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {stores.length === 0 && (
              <tr>
                <td colSpan="8">No stores found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Stores;
