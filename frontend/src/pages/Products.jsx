
import { useEffect, useState } from "react";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    description: "",
    sku: "",
    price: "",
    quantity: "",
  };

  const [formData, setFormData] = useState(initialForm);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/products");

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();
      setProducts(data);
      setError("");
    } catch (err) {
      setError("Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Edit product
  const handleEdit = (product) => {
    setEditingId(product.id);

    setFormData({
      name: product.name,
      description: product.description || "",
      sku: product.sku,
      price: product.price,
      quantity: product.quantity,
    });

    setShowForm(true);
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:8080/api/products/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Could not delete product");
      }

      await fetchProducts();
      alert("Product deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  // Cancel form
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId
        ? `http://localhost:8080/api/products/${editingId}`
        : "http://localhost:8080/api/products";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          quantity: Number(formData.quantity),
        }),
      });

      if (!response.ok) {
        throw new Error(
          editingId
            ? "Could not update product"
            : "Could not add product"
        );
      }

      const wasEditing = Boolean(editingId);

      handleCancel();
      await fetchProducts();

      alert(
        wasEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="dashboard-content">Loading products...</div>;
  }

  if (error) {
    return <div className="dashboard-content">{error}</div>;
  }

  return (
    <div className="dashboard-content">
      <div className="products-header">
        <div>
          <h1>Products</h1>
          <p>Manage your store products here.</p>
        </div>

        <button
          onClick={showForm ? handleCancel : () => setShowForm(true)}
        >
          {showForm ? "Cancel" : "+ Add Product"}
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="product-form">
          <input
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
          />

          <input
            name="sku"
            placeholder="SKU"
            value={formData.sku}
            onChange={handleChange}
            required
          />

          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Price"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <input
            name="quantity"
            type="number"
            min="0"
            step="1"
            placeholder="Quantity"
            value={formData.quantity}
            onChange={handleChange}
            required
          />

          <button type="submit">
            {editingId ? "Update Product" : "Save Product"}
          </button>
        </form>
      )}

      {/* Products Table */}
      <div className="dashboard-section">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>₹{product.price}</td>
                <td>{product.quantity}</td>

                <td>
                  <button onClick={() => handleEdit(product)}>
                    Edit
                  </button>

                  <button onClick={() => handleDelete(product.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {products.length === 0 && (
              <tr>
                <td colSpan="6">No products found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;
