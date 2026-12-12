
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
    (i) =>
      Number(i.stockQuantity) > 0 &&
      Number(i.stockQuantity) <= Number(i.reorderLevel)
  ).length;

  const outOfStock = inventory.filter(
    (i) => Number(i.stockQuantity) <= 0
  ).length;

  const inStock = inventory.length - lowStock - outOfStock;

  const statusCounts = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]
    .map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    }));

  const orderChartData = [
    { label: "Completed", value: statusCounts.find(x => x.status === "COMPLETED")?.count || 0, color: "#22c55e" },
    { label: "Confirmed", value: statusCounts.find(x => x.status === "CONFIRMED")?.count || 0, color: "#3b82f6" },
    { label: "Pending", value: statusCounts.find(x => x.status === "PENDING")?.count || 0, color: "#f59e0b" },
    { label: "Cancelled", value: statusCounts.find(x => x.status === "CANCELLED")?.count || 0, color: "#ef4444" },
  ];

  const inventoryChartData = [
    { label: "In Stock", value: inStock, color: "#22c55e" },
    { label: "Low Stock", value: lowStock, color: "#f59e0b" },
    { label: "Out of Stock", value: outOfStock, color: "#ef4444" },
  ];

  const bestSelling = Object.values(
    orders.reduce((acc, order) => {
      if (order.status === "CANCELLED") return acc;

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
    <div className="dashboard-content" style={styles.page}>
      <h1 style={styles.pageTitle}>Analytics</h1>
      <p style={styles.subtitle}>
        Overview of your store performance.
      </p>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.grid}>
        <Metric title="Total Orders" value={orders.length} />
        <Metric title="Completed Orders" value={completedOrders.length} />
        <Metric title="Completed Order Revenue" value={money(revenue)} />
        <Metric title="Products" value={products.length} />
        <Metric title="Total Inventory Stock" value={totalStock} />
        <Metric title="Low Stock Items" value={lowStock} />
      </div>

      <div style={styles.chartGrid}>
        <DonutChart
          title="Order Status Distribution"
          data={orderChartData}
          total={orders.length}
          unit="Orders"
        />

        <DonutChart
          title="Inventory Distribution"
          data={inventoryChartData}
          total={inventory.length}
          unit="Items"
        />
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

function DonutChart({ title, data, total, unit }) {
  let current = 0;

  const gradient = data.map((item) => {
    const start = current;
    const percentage = total > 0 ? (item.value / total) * 100 : 0;
    current += percentage;

    return `${item.color} ${start}% ${current}%`;
  }).join(", ");

  return (
    <section style={styles.chartPanel}>
      <h2 style={styles.heading}>{title}</h2>

      <div style={styles.chartContent}>
        <div style={styles.donutWrapper}>
          <p style={{ color: "white" }}>CHART TEST</p>
          <div
            style={{
              ...styles.donut,
              background:
                total > 0
                  ? `conic-gradient(${gradient})`
                  : "#293449",
            }}
          >
            <div style={styles.donutCenter}>
              <strong>{total}</strong>
              <span>{unit}</span>
            </div>
          </div>
        </div>

        <div style={styles.legend}>
          {data.map((item) => {
            const percentage =
              total > 0
                ? ((item.value / total) * 100).toFixed(1)
                : "0.0";

            return (
              <div key={item.label} style={styles.legendRow}>
                <div style={styles.legendLabel}>
                  <span
                    style={{
                      ...styles.dot,
                      background: item.color,
                    }}
                  />
                  <span>{item.label}</span>
                </div>

                <div style={styles.legendValue}>
                  <strong>{item.value}</strong>
                  <span>{percentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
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
  page: {
    color: "#e5e7eb",
  },

  pageTitle: {
    color: "#f8fafc",
    marginBottom: "6px",
  },

  subtitle: {
    color: "#94a3b8",
  },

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

  chartGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
    gap: "20px",
    marginTop: "22px",
  },

  chartPanel: {
    background: "#151d2d",
    color: "#e5e7eb",
    padding: "22px",
    borderRadius: "12px",
    border: "1px solid #293449",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
    minWidth: 0,
  },

  chartContent: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-around",
    gap: "20px",
    flexWrap: "wrap",
    paddingTop: "12px",
  },

  donutWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "10px",
  },

  donut: {
    width: "190px",
    height: "190px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    flexShrink: 0,
  },

  donutCenter: {
    width: "125px",
    height: "125px",
    borderRadius: "50%",
    background: "#151d2d",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#f8fafc",
    position: "absolute",
  },

  legend: {
    flex: "1 1 160px",
    minWidth: "150px",
  },

  legendRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "12px 0",
    borderBottom: "1px solid #293449",
    fontSize: "13px",
    color: "#cbd5e1",
  },

  legendLabel: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
  },

  legendValue: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  dot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    display: "inline-block",
    flexShrink: 0,
  },

  heading: {
    color: "#f8fafc",
    marginBottom: "14px",
    fontSize: "17px",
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
