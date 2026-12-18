
import { useEffect, useMemo, useState } from "react";
import { API } from "../api";
import {
  Package,
  ShoppingCart,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
  Boxes,
  Activity,
  RefreshCw,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";


function SalesLineChart({ data, money }) {
  const width = 720;
  const height = 260;
  const left = 68;
  const right = 20;
  const top = 24;
  const bottom = 42;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const maxValue = Math.max(...data.map((item) => item.amount), 0);
  const scaleMax = Math.max(
    Math.ceil(maxValue / 1000) * 1000,
    1000
  );

  const points = data.map((item, index) => ({
    x: left + (index / Math.max(data.length - 1, 1)) * chartWidth,
    y: top + chartHeight - (item.amount / scaleMax) * chartHeight,
    ...item,
  }));

  const smoothPath = points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;

    const previous = points[index - 1];
    const middleX = (previous.x + point.x) / 2;

    return `${path} Q ${middleX} ${previous.y}, ${middleX} ${(previous.y + point.y) / 2} T ${point.x} ${point.y}`;
  }, "");

  const areaPath = points.length
    ? `${smoothPath} L ${points[points.length - 1].x} ${top + chartHeight} L ${left} ${top + chartHeight} Z`
    : "";

  const labelInterval = Math.max(1, Math.ceil(points.length / 7));

  const formatAxisValue = (value) => {
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
    return `₹${Math.round(value)}`;
  };

  return (
    <div className="dashboard-chart-scroll">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="dashboard-sales-svg"
        role="img"
        aria-label="Revenue trend chart"
      >
        <defs>
          <linearGradient
            id="dashboardSalesGradient"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#19c8b5" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#19c8b5" stopOpacity="0.015" />
          </linearGradient>

          <linearGradient
            id="dashboardLineGradient"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor="#19c8b5" />
            <stop offset="100%" stopColor="#58c7ef" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3, 4].map((index) => {
          const y = top + (chartHeight / 4) * index;
          const value = scaleMax * (1 - index / 4);

          return (
            <g key={index}>
              <line
                x1={left}
                y1={y}
                x2={width - right}
                y2={y}
                stroke="#365064"
                strokeDasharray="4 6"
                opacity="0.65"
              />
              <text
                x={left - 12}
                y={y + 4}
                fill="#91a6b8"
                fontSize="11"
                textAnchor="end"
              >
                {formatAxisValue(value)}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#dashboardSalesGradient)" />}

        {smoothPath && (
          <path
            d={smoothPath}
            fill="none"
            stroke="url(#dashboardLineGradient)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((point, index) => (
          <g key={`${point.label}-${index}`} className="dashboard-chart-point">
            <circle
              cx={point.x}
              cy={point.y}
              r="10"
              fill="transparent"
            />
            <circle
              cx={point.x}
              cy={point.y}
              r="4.5"
              fill="#102536"
              stroke="#48e3d0"
              strokeWidth="2.5"
            >
              <title>{`${point.label}: ${money(point.amount)}`}</title>
            </circle>

            {(index % labelInterval === 0 || index === points.length - 1) && (
              <text
                x={point.x}
                y={height - 12}
                fill="#91a6b8"
                fontSize="11"
                textAnchor="middle"
              >
                {point.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}


function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [salesPeriod, setSalesPeriod] = useState(7);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const responses = await Promise.all([
        fetch(`${API}/products`),
        fetch(`${API}/orders`),
        fetch(`${API}/inventory`),
      ]);

      if (!responses.every((response) => response.ok)) {
        throw new Error("Unable to load dashboard data.");
      }

      const [productData, orderData, inventoryData] =
        await Promise.all(responses.map((response) => response.json()));

      setProducts(productData);
      setOrders(orderData);
      setInventory(inventoryData);
    } catch (err) {
      setError(err.message || "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const completedOrders = orders.filter(
    (order) => order.status === "COMPLETED"
  );

  const revenue = completedOrders.reduce(
    (sum, order) => sum + Number(order.totalAmount || 0),
    0
  );

  const totalStock = inventory.reduce(
    (sum, item) => sum + Number(item.stockQuantity || 0),
    0
  );

  const lowStockItems = inventory.filter(
    (item) =>
      Number(item.stockQuantity || 0) <= Number(item.reorderLevel || 0)
  );

  const outOfStockItems = inventory.filter(
    (item) => Number(item.stockQuantity || 0) === 0
  );

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.orderDate || 0) - new Date(a.orderDate || 0)
    )
    .slice(0, 5);

  const topProducts = Object.values(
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

  const salesData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: salesPeriod }, (_, index) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (salesPeriod - 1 - index));

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const amount = completedOrders
        .filter((order) => {
          const orderDate = new Date(order.orderDate);
          return orderDate >= date && orderDate < nextDate;
        })
        .reduce(
          (sum, order) => sum + Number(order.totalAmount || 0),
          0
        );

      return {
        label:
          salesPeriod === 7
            ? date.toLocaleDateString("en-IN", { weekday: "short" })
            : date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              }),
        amount,
      };
    });
  }, [orders, salesPeriod]);

  const periodRevenue = salesData.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const averageDailySales = periodRevenue / salesPeriod;

  const stockCategories = [
    {
      label: "Healthy Stock",
      count: inventory.length - lowStockItems.length,
      color: "#35d6a4",
    },
    {
      label: "Low Stock",
      count: lowStockItems.length - outOfStockItems.length,
      color: "#e9bd69",
    },
    {
      label: "Out of Stock",
      count: outOfStockItems.length,
      color: "#e77986",
    },
  ];

  const stockTotal = Math.max(inventory.length, 1);

  const getStatusStyle = (status) => {
    const styles = {
      PENDING: "pending",
      CONFIRMED: "confirmed",
      COMPLETED: "completed",
      CANCELLED: "cancelled",
    };
    return styles[status] || "default";
  };

  const statusIcon = (status) => {
    const icons = {
      PENDING: <Clock3 size={13} />,
      CONFIRMED: <CheckCircle2 size={13} />,
      COMPLETED: <CheckCircle2 size={13} />,
      CANCELLED: <XCircle size={13} />,
    };
    return icons[status] || null;
  };

  if (loading) {
    return (
      <div className="dashboard-content dashboard-page">
        <div className="dashboard-loading">
          <RefreshCw size={25} className="dashboard-spin" />
          <p>Loading your store dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-content dashboard-page">
      <div className="dashboard-page-header">
        <div>
          <span className="dashboard-eyebrow">STORE PERFORMANCE</span>
          <h1>Dashboard</h1>
          <p>Here's what's happening with your store today.</p>
        </div>

        <div className="dashboard-header-actions">
          <span className="dashboard-live-badge">
            <span className="dashboard-live-dot" />
            Live Data
          </span>
          <button
            className="dashboard-refresh"
            onClick={loadDashboard}
            type="button"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      <div className="dashboard-section-heading">
        <span>PERFORMANCE OVERVIEW</span>
        <div />
      </div>

      <div
        className="dashboard-stats-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "18px",
        }}
      >
        <MetricCard
          title="Total Revenue"
          value={money(revenue)}
          subtitle="From completed orders"
          icon={<IndianRupee size={20} />}
          accent="teal"
        />
        <MetricCard
          title="Total Orders"
          value={orders.length.toLocaleString("en-IN")}
          subtitle={`${completedOrders.length} completed`}
          icon={<ShoppingCart size={20} />}
          accent="cyan"
        />
        <MetricCard
          title="Total Products"
          value={products.length.toLocaleString("en-IN")}
          subtitle={`${totalStock.toLocaleString("en-IN")} units in inventory`}
          icon={<Package size={20} />}
          accent="blue"
        />
        <MetricCard
          title="Low Stock Alerts"
          value={lowStockItems.length}
          subtitle={`${outOfStockItems.length} out of stock`}
          icon={<AlertTriangle size={20} />}
          accent="amber"
        />
      </div>

      <div
        className="dashboard-main-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 2fr) minmax(260px, 1fr)",
          gap: "20px",
          alignItems: "stretch",
        }}
      >
        <section className="dashboard-panel dashboard-sales-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Sales Trend</h2>
              <p>Completed-order revenue over time</p>
            </div>
            <div className="dashboard-panel-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          <div className="dashboard-period-filters">
            {[7, 30, 90].map((days) => (
              <button
                key={days}
                type="button"
                className={salesPeriod === days ? "active" : ""}
                onClick={() => setSalesPeriod(days)}
              >
                {days} Days
              </button>
            ))}
          </div>

          <div className="dashboard-chart-total">{money(periodRevenue)}</div>
          <p className="dashboard-chart-caption">
            Revenue generated in the last {salesPeriod} days
          </p>

          <SalesLineChart data={salesData} money={money} />

          <div className="dashboard-sales-footer">
            <div>
              <span>Average daily sales</span>
              <strong>{money(averageDailySales)}</strong>
            </div>
            <div className="dashboard-sales-footer-right">
              <span>Selected period</span>
              <strong>Last {salesPeriod} days</strong>
            </div>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Inventory Summary</h2>
              <p>Current stock position</p>
            </div>
            <div className="dashboard-panel-icon">
              <Boxes size={19} />
            </div>
          </div>

          <div className="dashboard-stock-total">
            {totalStock.toLocaleString("en-IN")}
            <span>Total units</span>
          </div>

          <div className="dashboard-stock-bar">
            {stockCategories.map((item) => (
              <div
                key={item.label}
                style={{
                  width: `${(item.count / stockTotal) * 100}%`,
                  background: item.color,
                }}
              />
            ))}
          </div>

          <div className="dashboard-stock-list">
            {stockCategories.map((item) => (
              <div className="dashboard-stock-row" key={item.label}>
                <div>
                  <span
                    className="dashboard-stock-dot"
                    style={{ background: item.color }}
                  />
                  {item.label}
                </div>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section
        className="dashboard-panel dashboard-orders-panel"
        style={{ width: "100%", minWidth: 0 }}
      >
        <div className="dashboard-panel-heading">
          <div>
            <h2>Recent Orders</h2>
            <p>Your latest customer transactions</p>
          </div>
          <div className="dashboard-panel-icon">
            <ShoppingCart size={19} />
          </div>
        </div>

        <div className="dashboard-table-wrap">
          <table className="dashboard-modern-table">
            <thead>
              <tr>
                {["Order ID", "Customer", "Date", "Amount", "Status"].map(
                  (heading) => (
                    <th key={heading}>{heading}</th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="dashboard-empty">
                    No orders yet. Create your first order to see activity here.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td className="dashboard-order-id">#{order.orderId}</td>
                    <td>{order.customerName}</td>
                    <td>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td className="dashboard-order-amount">
                      {money(order.totalAmount)}
                    </td>
                    <td>
                      <span className={`dashboard-status ${getStatusStyle(order.status)}`}>
                        {statusIcon(order.status)}
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div
        className="dashboard-main-grid dashboard-bottom-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "20px",
          alignItems: "stretch",
        }}
      >
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Top Selling Products</h2>
              <p>Based on non-cancelled order quantities</p>
            </div>
            <div className="dashboard-panel-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          {topProducts.length === 0 ? (
            <p className="dashboard-empty">No sales data available yet.</p>
          ) : (
            <div className="dashboard-top-products">
              {topProducts.map((item, index) => (
                <div className="dashboard-product-row" key={item.id}>
                  <span className={`dashboard-product-rank rank-${index + 1}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="dashboard-product-name">{item.name}</span>
                  <strong>{item.quantity} units</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Low Stock Alerts</h2>
              <p>Inventory items that need attention</p>
            </div>
            <div className="dashboard-panel-icon dashboard-warning-icon">
              <AlertTriangle size={19} />
            </div>
          </div>

          {lowStockItems.length === 0 ? (
            <p className="dashboard-empty">
              No low-stock items. Everything looks good!
            </p>
          ) : (
            <div className="dashboard-alert-list">
              {lowStockItems.slice(0, 5).map((item, index) => (
                <div className="dashboard-alert-row" key={item.id ?? index}>
                  <div>
                    <strong>
                      {item.productName ||
                        item.product?.name ||
                        `Product #${item.productId}`}
                    </strong>
                    <span>Reorder level: {item.reorderLevel}</span>
                  </div>
                  <strong className="dashboard-alert-quantity">
                    {item.stockQuantity} left
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-footer-note">
        <Activity size={13} />
        Dashboard figures are calculated from your connected StoreOps database.
      </div>
    </div>
  );
}

function MetricCard({ title, value, subtitle, icon, accent }) {
  return (
    <div className={`dashboard-metric dashboard-metric-${accent}`}>
      <div className="dashboard-metric-top">
        <div className="dashboard-metric-icon">{icon}</div>
        <span className="dashboard-metric-dot" />
      </div>
      <p>{title}</p>
      <h2>{value}</h2>
      <span className="dashboard-metric-subtitle">{subtitle}</span>
    </div>
  );
}

export default Dashboard;
