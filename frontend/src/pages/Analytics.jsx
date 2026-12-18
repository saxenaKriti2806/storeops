
import { useEffect, useState } from "react";
import { API } from "../api";
import {
  BarChart3,
  ShoppingBag,
  TrendingUp,
  Package,
  Warehouse,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Clock3,
  XCircle,
  Boxes,
} from "lucide-react";

function Analytics() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");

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

  useEffect(() => {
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
    {
      label: "Completed",
      value: statusCounts.find((x) => x.status === "COMPLETED")?.count || 0,
      color: "#35d6a4",
    },
    {
      label: "Confirmed",
      value: statusCounts.find((x) => x.status === "CONFIRMED")?.count || 0,
      color: "#55bce9",
    },
    {
      label: "Pending",
      value: statusCounts.find((x) => x.status === "PENDING")?.count || 0,
      color: "#e9bd69",
    },
    {
      label: "Cancelled",
      value: statusCounts.find((x) => x.status === "CANCELLED")?.count || 0,
      color: "#e77986",
    },
  ];

  const inventoryChartData = [
    { label: "In Stock", value: inStock, color: "#35d6a4" },
    { label: "Low Stock", value: lowStock, color: "#e9bd69" },
    { label: "Out of Stock", value: outOfStock, color: "#e77986" },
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
  )
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const maxSellingQuantity = Math.max(
    ...bestSelling.map((item) => item.quantity),
    1
  );

  if (loading) {
    return (
      <div className="dashboard-content analytics-page">
        <div className="analytics-loading">
          <RefreshCw className="analytics-spin" size={26} />
          <p>Preparing your store analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-content analytics-page">
      <div className="analytics-header">
        <div>
          <span className="analytics-eyebrow">BUSINESS INTELLIGENCE</span>
          <h1>Analytics</h1>
          <p>Your store performance, sales activity and inventory insights.</p>
        </div>

        <button
          type="button"
          className="analytics-refresh"
          onClick={loadAnalytics}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh data
        </button>
      </div>

      {error && (
        <div className="analytics-error">
          <XCircle size={18} />
          {error}
        </div>
      )}

      <div className="analytics-section-label">
        <span>PERFORMANCE OVERVIEW</span>
        <div />
      </div>

      <div className="analytics-metrics">
        <Metric
          title="Total Orders"
          value={orders.length}
          icon={<ShoppingBag size={20} />}
          accent="teal"
          caption="All recorded orders"
        />

        <Metric
          title="Completed Orders"
          value={completedOrders.length}
          icon={<CheckCircle2 size={20} />}
          accent="green"
          caption="Successfully completed"
        />

        <Metric
          title="Completed Revenue"
          value={money(revenue)}
          icon={<TrendingUp size={20} />}
          accent="cyan"
          caption="From completed orders"
        />

        <Metric
          title="Total Products"
          value={products.length}
          icon={<Package size={20} />}
          accent="blue"
          caption="Products in catalogue"
        />

        <Metric
          title="Total Inventory"
          value={totalStock.toLocaleString("en-IN")}
          icon={<Warehouse size={20} />}
          accent="purple"
          caption="Units across inventory"
        />

        <Metric
          title="Low Stock Items"
          value={lowStock}
          icon={<AlertTriangle size={20} />}
          accent="amber"
          caption="At or below reorder level"
        />
      </div>

      <div className="analytics-section-label analytics-chart-label">
        <span>STORE DISTRIBUTION</span>
        <div />
      </div>

      <div className="analytics-chart-grid">
        <DonutChart
          title="Order Status"
          description="Distribution of customer orders"
          data={orderChartData}
          total={orders.length}
          unit="Orders"
          icon={<BarChart3 size={18} />}
        />

        <DonutChart
          title="Inventory Health"
          description="Current stock availability"
          data={inventoryChartData}
          total={inventory.length}
          unit="Items"
          icon={<Boxes size={18} />}
        />
      </div>

      <div className="analytics-lower-grid">
        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div className="analytics-panel-icon">
              <BarChart3 size={18} />
            </div>
            <div>
              <h2>Order Status Breakdown</h2>
              <p>Current order pipeline</p>
            </div>
          </div>

          <div className="analytics-status-list">
            {statusCounts.map((item) => {
              const config = {
                COMPLETED: {
                  color: "#35d6a4",
                  icon: <CheckCircle2 size={16} />,
                  label: "Completed",
                },
                CONFIRMED: {
                  color: "#55bce9",
                  icon: <CheckCircle2 size={16} />,
                  label: "Confirmed",
                },
                PENDING: {
                  color: "#e9bd69",
                  icon: <Clock3 size={16} />,
                  label: "Pending",
                },
                CANCELLED: {
                  color: "#e77986",
                  icon: <XCircle size={16} />,
                  label: "Cancelled",
                },
              }[item.status];

              const percentage =
                orders.length > 0
                  ? (item.count / orders.length) * 100
                  : 0;

              return (
                <div className="analytics-status-item" key={item.status}>
                  <div className="analytics-status-top">
                    <div className="analytics-status-name">
                      <span
                        className="analytics-status-icon"
                        style={{ color: config.color }}
                      >
                        {config.icon}
                      </span>
                      <span>{config.label}</span>
                    </div>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="analytics-progress-track">
                    <div
                      className="analytics-progress-fill"
                      style={{
                        width: `${percentage}%`,
                        background: config.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div className="analytics-panel-icon">
              <TrendingUp size={18} />
            </div>
            <div>
              <h2>Top Selling Products</h2>
              <p>Ranked by units ordered</p>
            </div>
          </div>

          {bestSelling.length === 0 ? (
            <div className="analytics-no-data">
              <Package size={27} />
              <p>No order items available yet.</p>
            </div>
          ) : (
            <div className="analytics-selling-list">
              {bestSelling.map((item, index) => (
                <div className="analytics-selling-item" key={item.id}>
                  <div className={`analytics-rank rank-${index + 1}`}>
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="analytics-selling-info">
                    <div className="analytics-selling-name">
                      <strong>{item.name}</strong>
                      <span>{item.quantity} units</span>
                    </div>
                    <div className="analytics-progress-track">
                      <div
                        className="analytics-progress-fill analytics-selling-fill"
                        style={{
                          width: `${(item.quantity / maxSellingQuantity) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Metric({ title, value, icon, accent, caption }) {
  return (
    <div className={`analytics-metric analytics-metric-${accent}`}>
      <div className="analytics-metric-top">
        <div className="analytics-metric-icon">{icon}</div>
        <span className="analytics-metric-indicator" />
      </div>
      <p className="analytics-metric-title">{title}</p>
      <h2 className="analytics-metric-value">{value}</h2>
      <span className="analytics-metric-caption">{caption}</span>
    </div>
  );
}

function DonutChart({ title, description, data, total, unit, icon }) {
  let current = 0;

  const gradient = data
    .map((item) => {
      const start = current;
      const percentage = total > 0 ? (item.value / total) * 100 : 0;
      current += percentage;
      return `${item.color} ${start}% ${current}%`;
    })
    .join(", ");

  return (
    <section className="analytics-chart-panel">
      <div className="analytics-panel-heading">
        <div className="analytics-panel-icon">{icon}</div>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      <div className="analytics-chart-content">
        <div className="analytics-donut-wrapper">
          <div
            className="analytics-donut"
            style={{
              background:
                total > 0
                  ? `conic-gradient(${gradient})`
                  : "rgba(130, 155, 175, 0.15)",
            }}
          >
            <div className="analytics-donut-center">
              <strong>{total}</strong>
              <span>{unit}</span>
            </div>
          </div>
        </div>

        <div className="analytics-legend">
          {data.map((item) => {
            const percentage =
              total > 0
                ? ((item.value / total) * 100).toFixed(1)
                : "0.0";

            return (
              <div className="analytics-legend-row" key={item.label}>
                <div className="analytics-legend-label">
                  <span
                    className="analytics-legend-dot"
                    style={{ background: item.color }}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="analytics-legend-value">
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

export default Analytics;
