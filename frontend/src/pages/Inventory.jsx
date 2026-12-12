
import { useEffect, useState } from "react";

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    storeId: "",
    productId: "",
    stockQuantity: "",
    reorderLevel: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchInventory = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/inventory");

      if (!response.ok) {
        throw new Error("Failed to fetch inventory");
      }

      const data = await response.json();
      setInventory(data);
      setError("");
    } catch (err) {
      setError("Unable to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      storeId: item.store.id,
      productId: item.product.id,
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

    try {
      const url = editingId
        ? `http://localhost:8080/api/inventory/${editingId}`
        : `http://localhost:8080/api/inventory/stores/${formData.storeId}/products/${formData.productId}`;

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

      const wasEditing = Boolean(editingId);
      handleCancel();
      await fetchInventory();

      alert(
        wasEditing
          ? "Inventory updated successfully!"
          : "Inventory added successfully!"
      );
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="dashboard-content">Loading inventory...</div>;
  }

  if (error) {
    return <div className="dashboard-content">{error}</div>;
  }

  return (
    <div className="dashboard-content">
      <div className="products-header">
        <div>
          <h1>Inventory</h1>
          <p>Track stock levels across your stores.</p>
        </div>

        <button
          onClick={showForm ? handleCancel : () => setShowForm(true)}
        >
          {showForm ? "Cancel" : "+ Add Inventory"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="product-form">
          {!editingId && (
            <>
              <input
                name="storeId"
                type="number"
                min="1"
                placeholder="Store ID"
                value={formData.storeId}
                onChange={handleChange}
                required
              />

              <input
                name="productId"
                type="number"
                min="1"
                placeholder="Product ID"
                value={formData.productId}
                onChange={handleChange}
                required
              />
            </>
          )}

          <input
            name="stockQuantity"
            type="number"
            min="0"
            placeholder="Stock Quantity"
            value={formData.stockQuantity}
            onChange={handleChange}
            required
          />

          <input
            name="reorderLevel"
            type="number"
            min="0"
            placeholder="Reorder Level"
            value={formData.reorderLevel}
            onChange={handleChange}
            required
          />

          <button type="submit">
            {editingId ? "Update Inventory" : "Save Inventory"}
          </button>
        </form>
      )}

      <div className="dashboard-section">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Store</th>
              <th>Stock</th>
              <th>Reorder Level</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {inventory.map((item) => {
              const lowStock =
                item.stockQuantity <= item.reorderLevel;

              return (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.product?.name}</td>
                  <td>{item.store?.name}</td>
                  <td>{item.stockQuantity}</td>
                  <td>{item.reorderLevel}</td>
                  <td>
                    <span
                      style={{
                        color: lowStock ? "#dc2626" : "#16a34a",
                        fontWeight: 600,
                      }}
                    >
                      {lowStock ? "Low Stock" : "In Stock"}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleEdit(item)}>
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}

            {inventory.length === 0 && (
              <tr>
                <td colSpan="7">No inventory records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Inventory;
