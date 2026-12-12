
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
  const [items, setItems] = useState([{ productId: "", quantity: 1 }]);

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

    if (
      !customerId ||
      !storeId ||
      items.some((item) => !item.productId || Number(item.quantity) < 1)
    ) {
      setError("Please complete all order details.");
      return;
    }

    const payload = {
      customerId: Number(customerId),
      storeId: Number(storeId),
      items: items.map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
      })),
    };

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

  const money = (amount) => `₹${Number(amount || 0).toFixed(2)}`;

  return (
    <div className="dashboard-content">
      <h1>Orders</h1>
      <p>Manage customer orders and track their status.</p>

      {error && <p style={styles.error}>{error}</p>}

      <section style={styles.panel}>
        <h2>Create New Order</h2>

        <form onSubmit={createOrder}>
          <div style={styles.formGrid}>
            <label style={styles.label}>
              Customer
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
                style={styles.input}
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>

            <label style={styles.label}>
              Store
              <select
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
                required
                style={styles.input}
              >
                <option value="">Select store</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
          </div>

          <h3 style={styles.subheading}>Order Items</h3>

          {items.map((item, index) => (
            <div key={index} style={styles.itemRow}>
              <select
                value={item.productId}
                onChange={(e) => updateItem(index, "productId", e.target.value)}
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
                onChange={(e) => updateItem(index, "quantity", e.target.value)}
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
          <p style={styles.muted}>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p style={styles.muted}>No orders found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["ID", "Customer", "Date", "Items", "Total", "Status", "Actions"].map((heading) => (
                    <th key={heading} style={styles.th}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td style={styles.td}>#{order.orderId}</td>
                    <td style={styles.td}>{order.customerName}</td>
                    <td style={styles.td}>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td style={styles.td}>{order.items?.length || 0}</td>
                    <td style={styles.td}>{money(order.totalAmount)}</td>
                    <td style={styles.td}>
                      <span style={styles.status}>{order.status}</span>
                    </td>
                    <td style={styles.td}>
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

          <p style={styles.detailText}><strong>Customer:</strong> {selectedOrder.customerName}</p>
          <p style={styles.detailText}><strong>Status:</strong> {selectedOrder.status}</p>
          <p style={styles.detailText}><strong>Total:</strong> {money(selectedOrder.totalAmount)}</p>

          <h3 style={styles.subheading}>Products</h3>
          {selectedOrder.items?.map((item, index) => (
            <p key={index} style={styles.detailText}>
              {item.productName} — Qty: {item.quantity} — {money(item.subtotal)}
            </p>
          ))}

          <div style={styles.actions}>
            {getNextStatuses(selectedOrder.status).map((status) => (
              <button
                key={status}
                onClick={() => updateStatus(selectedOrder.orderId, status)}
                style={status === "CANCELLED" ? styles.dangerButton : styles.primaryButton}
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
    background: "#151d2d",
    color: "#e5e7eb",
    padding: "22px",
    borderRadius: "12px",
    marginTop: "22px",
    border: "1px solid #293449",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
  },
  label: {
    color: "#cbd5e1",
    display: "block",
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
    background: "#0b1220",
    color: "#e5e7eb",
    border: "1px solid #374151",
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
    background: "#7654d6",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "7px",
  },
  secondaryButton: {
    background: "#30264f",
    color: "#c4b5fd",
    border: "1px solid #59458c",
    padding: "9px 13px",
    borderRadius: "7px",
  },
  dangerButton: {
    background: "#451f2a",
    color: "#fca5a5",
    border: "1px solid #7f2939",
    padding: "9px 13px",
    borderRadius: "7px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    color: "#a78bfa",
    padding: "13px",
    borderBottom: "1px solid #374151",
    textAlign: "left",
  },
  td: {
    color: "#e5e7eb",
    padding: "13px",
    borderBottom: "1px solid #293449",
  },
  status: {
    background: "#30264f",
    color: "#c4b5fd",
    padding: "5px 9px",
    borderRadius: "20px",
    fontSize: "12px",
  },
  subheading: {
    color: "#e5e7eb",
    marginTop: "18px",
  },
  detailText: {
    color: "#cbd5e1",
    marginTop: "10px",
  },
  muted: {
    color: "#94a3b8",
    marginTop: "12px",
  },
  error: {
    color: "#fca5a5",
    background: "#451f2a",
    border: "1px solid #7f2939",
    padding: "12px",
    borderRadius: "8px",
    margin: "12px 0",
  },
};

export default Orders;
