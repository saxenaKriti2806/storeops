
import { useEffect, useState } from "react";

const API = "http://localhost:8080/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [customerId, setCustomerId] = useState("");
  const [storeId, setStoreId] = useState("");
  const [items, setItems] = useState([
    { productId: "", quantity: 1 },
  ]);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [o, c, s, p] = await Promise.all([
        fetch(`${API}/orders`),
        fetch(`${API}/customers`),
        fetch(`${API}/stores`),
        fetch(`${API}/products`),
      ]);

      if (![o, c, s, p].every((r) => r.ok)) {
        throw new Error("Unable to load order data.");
      }

      const [ordersData, customersData, storesData, productsData] =
        await Promise.all([o.json(), c.json(), s.json(), p.json()]);

      setOrders(ordersData);
      setCustomers(customersData);
      setStores(storesData.filter((store) => store.active));
      setProducts(productsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateItem = (index, field, value) => {
    setItems((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    setItems([...items, { productId: "", quantity: 1 }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const createOrder = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      customerId: Number(customerId),
      storeId: Number(storeId),
      items: items.map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
      })),
    };

    if (
      !customerId ||
      !storeId ||
      items.some((item) => !item.productId || Number(item.quantity) < 1)
    ) {
      setError("Please complete all order details.");
      return;
    }

    try {
      const response = await fetch(`${API}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Could not create order.");
      }

      alert("Order created successfully!");
      setCustomerId("");
      setStoreId("");
      setItems([{ productId: "", quantity: 1 }]);
      setSelectedOrder(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (orderId, status) => {
    if (!window.confirm(`Change order status to ${status}?`)) return;

    try {
      const response = await fetch(`${API}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Status update failed.");
      }

      await loadData();
      setSelectedOrder(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const getNextStatuses = (status) => {
    if (status === "PENDING") return ["CONFIRMED", "CANCELLED"];
    if (status === "CONFIRMED") return ["COMPLETED", "CANCELLED"];
    return [];
  };

  const money = (amount) =>
    `₹${Number(amount || 0).toFixed(2)}`;

  return (
    <div className="dashboard-content">
      <h1>Orders</h1>
      <p>Manage customer orders and track their status.</p>

      {error && (
        <p style={{ color: "crimson", margin: "12px 0" }}>{error}</p>
      )}

      <section style={styles.panel}>
        <h2>Create New Order</h2>

        <form onSubmit={createOrder}>
          <div style={styles.formGrid}>
            <label>
              Customer
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
                style={styles.input}
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Store
              <select
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
                required
                style={styles.input}
              >
                <option value="">Select store</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <h3>Order Items</h3>

          {items.map((item, index) => (
            <div key={index} style={styles.itemRow}>
              <select
                value={item.productId}
                onChange={(e) =>
                  updateItem(index, "productId", e.target.value)
                }
                required
                style={styles.input}
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {money(p.price)}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  updateItem(index, "quantity", e.target.value)
                }
                required
                style={styles.input}
                placeholder="Quantity"
              />

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  style={styles.dangerButton}
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          <div style={styles.actions}>
            <button type="button" onClick={addItem} style={styles.secondaryButton}>
              + Add Product
            </button>

            <button type="submit" style={styles.primaryButton}>
              Create Order
            </button>
          </div>
        </form>
      </section>

      <section style={styles.panel}>
        <h2>All Orders</h2>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td>#{order.orderId}</td>
                    <td>{order.customerName}</td>
                    <td>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>{order.items?.length || 0}</td>
                    <td>{money(order.totalAmount)}</td>
                    <td>
                      <span style={styles.status}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        style={styles.secondaryButton}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <section style={styles.panel}>
          <div style={styles.actions}>
            <h2>Order #{selectedOrder.orderId} Details</h2>
            <button
              onClick={() => setSelectedOrder(null)}
              style={styles.dangerButton}
            >
              Close
            </button>
          </div>

          <p><strong>Customer:</strong> {selectedOrder.customerName}</p>
          <p><strong>Status:</strong> {selectedOrder.status}</p>
          <p><strong>Total:</strong> {money(selectedOrder.totalAmount)}</p>

          <h3>Products</h3>
          {selectedOrder.items?.map((item, index) => (
            <p key={index}>
              {item.productName} — Qty: {item.quantity} —
              {money(item.subtotal)}
            </p>
          ))}

          <div style={styles.actions}>
            {getNextStatuses(selectedOrder.status).map((status) => (
              <button
                key={status}
                onClick={() => updateStatus(selectedOrder.orderId, status)}
                style={
                  status === "CANCELLED"
                    ? styles.dangerButton
                    : styles.primaryButton
                }
              >
                {status}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const styles = {
  panel: {
    background: "#fff",
    padding: "22px",
    borderRadius: "12px",
    marginTop: "22px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    margin: "16px 0",
  },
  itemRow: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr auto",
    gap: "10px",
    margin: "12px 0",
  },
  input: {
    width: "100%",
    padding: "11px",
    border: "1px solid #ddd",
    borderRadius: "7px",
    marginTop: "6px",
    boxSizing: "border-box",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "16px",
  },
  primaryButton: {
    background: "#6750a4",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  secondaryButton: {
    background: "#eee9f8",
    color: "#493579",
    border: "none",
    padding: "9px 13px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  dangerButton: {
    background: "#fde8e8",
    color: "#b42318",
    border: "none",
    padding: "9px 13px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  status: {
    background: "#eee9f8",
    color: "#493579",
    padding: "5px 9px",
    borderRadius: "20px",
    fontSize: "12px",
  },
};

export default Orders;
