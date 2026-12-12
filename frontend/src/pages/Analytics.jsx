
import { useEffect, useState } from "react";

const API = "http://localhost:8080/api";

function Analytics() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const responses = await Promise.all([
          fetch(`${API}/orders`),
          fetch(`${API}/products`),
          fetch(`${API}/inventory`),
        ]);

        if (!responses.every((r) => r.ok)) {
          throw new Error("Unable to load analytics data.");
        }

        const [o, p, i] = await Promise.all(
          responses.map((r) => r.json())
        );

        setOrders(o);
        setProducts(p);
        setInventory(i);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  const completedOrders = orders.filter(
    (o) => o.status === "COMPLETED"
  );

  const revenue = completedOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount || 0), 0
  );

  const totalStock = inventory.reduce(
    (sum, i) => sum + Number(i.stockQuantity || 0), 0
  );

  const lowStock = inventory.filter(
    (i) => i.stockQuantity <= i.reorderLevel
  ).length;

  const statusCounts = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]
    .map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    }));

  const bestSelling = Object.values(
    orders.reduce((acc, order) => {
      order.items?.forEach((item) => {
        const id = item.productId;
        if (!acc[id]) {
          acc[id] = {
            id,
            name: item.productName,
            quantity: 0,
          };
        }
        acc[id].quantity += Number(item.quantity || 0);
      });
      return acc;
    }, {})
  ).sort((a, b) => b.quantity - a.quantity).slice(0, 5);

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  if (loading) {
    return (
      <div className="dashboard-content" style={{ color: "#e5e7eb" }}>
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="dashboard-content">
      <h1>Analytics</h1>
      <p>Overview of your store performance.</p>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.grid}>
        <Metric title="Total Orders" value={orders.length} />
        <Metric title="Completed Orders" value={completedOrders.length} />
        <Metric title="Completed Order Revenue" value={money(revenue)} />
        <Metric title="Products" value={products.length} />
        <Metric title="Total Inventory Stock" value={totalStock} />
        <Metric title="Low Stock Items" value={lowStock} />
      </div>

      <section style={styles.panel}>
        <h2 style={styles.heading}>Order Status Breakdown</h2>

        {statusCounts.map((item) => (
          <div key={item.status} style={styles.statusRow}>
            <span>{item.status}</span>
            <strong>{item.count}</strong>
          </div>
        ))}
      </section>

      <section style={styles.panel}>
        <h2 style={styles.heading}>Top Selling Products</h2>

        {bestSelling.length === 0 ? (
          <p style={styles.muted}>No order items available yet.</p>
        ) : (
          bestSelling.map((item) => (
            <div key={item.id} style={styles.statusRow}>
              <span>{item.name}</span>
              <strong>{item.quantity} units</strong>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

function Metric({ title, value }) {
  return (
    <div style={styles.metric}>
      <p style={styles.metricTitle}>{title}</p>
      <h2 style={styles.metricValue}>{value}</h2>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginTop: "22px",
  },

  metric: {
    background: "#151d2d",
    color: "#e5e7eb",
    padding: "22px",
    borderRadius: "12px",
    border: "1px solid #293449",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
  },

  metricTitle: {
    color: "#94a3b8",
    margin: 0,
    fontSize: "14px",
  },

  metricValue: {
    color: "#f8fafc",
    marginTop: "12px",
    marginBottom: 0,
    fontSize: "25px",
  },

  panel: {
    background: "#151d2d",
    color: "#e5e7eb",
    padding: "22px",
    borderRadius: "12px",
    marginTop: "22px",
    border: "1px solid #293449",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
  },

  heading: {
    color: "#f8fafc",
    marginBottom: "14px",
  },

  statusRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 4px",
    borderBottom: "1px solid #293449",
    color: "#cbd5e1",
  },

  muted: {
    color: "#94a3b8",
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

export default Analytics;
