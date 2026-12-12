
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  ShoppingCart,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
  Boxes,
  Activity,
} from "lucide-react";

const API = "http://localhost:8080/api";

function SalesLineChart({ data, money }) {
  const width = 620;
  const height = 230;
  const left = 55;
  const right = 20;
  const top = 22;
  const bottom = 38;

  const max = Math.max(...data.map((item) => item.amount), 1);
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const points = data.map((item, index) => ({
    x: left + (index / Math.max(data.length - 1, 1)) * chartWidth,
    y: top + chartHeight - (item.amount / max) * chartHeight,
    ...item,
  }));

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${left},${top + chartHeight} ${line} ${width - right},${top + chartHeight}`;

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", minWidth: "350px", display: "block" }}
      >
        <defs>
          <linearGradient id="salesAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3].map((index) => {
          const y = top + (chartHeight / 3) * index;
          const value = max * (1 - index / 3);

          return (
            <g key={index}>
              <line
                x1={left}
                y1={y}
                x2={width - right}
                y2={y}
                stroke="#293449"
                strokeDasharray="4 5"
              />
              <text
                x={left - 10}
                y={y + 4}
                fill="#64748b"
                fontSize="10"
                textAnchor="end"
              >
                {value >= 1000
                  ? `₹${(value / 1000).toFixed(1)}k`
                  : `₹${Math.round(value)}`}
              </text>
            </g>
          );
        })}

        <polygon points={area} fill="url(#salesAreaGradient)" />

        <polyline
          points={line}
          fill="none"
          stroke="#a78bfa"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, index) => (
          <g key={index}>
            <circle
              cx={point.x}
              cy={point.y}
              r="5"
              fill="#151d2d"
              stroke="#a78bfa"
              strokeWidth="3"
            >
              <title>{`${point.label}: ${money(point.amount)}`}</title>
            </circle>

            <text
              x={point.x}
              y={height - 10}
              fill="#94a3b8"
              fontSize="11"
              textAnchor="middle"
            >
              {point.label}
            </text>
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

  useEffect(() => {
    const loadDashboard = async () => {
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

  // Dynamic sales data for selected date range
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
  }, [completedOrders, salesPeriod]);

  const weeklyRevenue = salesData.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const averageDailySales = weeklyRevenue / salesPeriod;

  const stats = [
    {
      title: "Total Revenue",
      value: loading ? "..." : money(revenue),
      subtitle: "From completed orders",
      icon: IndianRupee,
      color: "#a78bfa",
      background: "#30264f",
    },
    {
      title: "Total Orders",
      value: loading ? "..." : orders.length.toLocaleString("en-IN"),
      subtitle: `${completedOrders.length} completed`,
      icon: ShoppingCart,
      color: "#60a5fa",
      background: "#172e4a",
    },
    {
      title: "Total Products",
      value: loading ? "..." : products.length.toLocaleString("en-IN"),
      subtitle: `${totalStock.toLocaleString("en-IN")} units in inventory`,
      icon: Package,
      color: "#34d399",
      background: "#153b34",
    },
    {
      title: "Low Stock Alerts",
      value: loading ? "..." : lowStockItems.length,
      subtitle: `${outOfStockItems.length} out of stock`,
      icon: AlertTriangle,
      color: "#fbbf24",
      background: "#44351c",
    },
  ];

  const getStatusStyle = (status) => {
    const colors = {
      PENDING: { color: "#fbbf24", background: "#44351c" },
      CONFIRMED: { color: "#60a5fa", background: "#172e4a" },
      COMPLETED: { color: "#34d399", background: "#153b34" },
      CANCELLED: { color: "#fca5a5", background: "#451f2a" },
    };

    return colors[status] || {
      color: "#cbd5e1",
      background: "#263247",
    };
  };

  if (loading) {
    return (
      <div className="dashboard-content" style={styles.loading}>
        Loading your dashboard...
      </div>
    );
  }

  return (
    <div className="dashboard-content" style={styles.page}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        <div style={styles.liveBadge}>
          <span style={styles.liveDot} />
          Live Data
        </div>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {/* KPI CARDS */}
      <div style={styles.statsGrid}>
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} style={styles.statCard}>
              <div style={styles.statTop}>
                <div style={{ ...styles.iconBox, background: stat.background }}>
                  <Icon size={21} color={stat.color} />
                </div>
                <Activity size={17} color="#64748b" />
              </div>

              <p style={styles.statTitle}>{stat.title}</p>
              <h2 style={styles.statValue}>{stat.value}</h2>
              <p style={styles.statSubtitle}>{stat.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* SALES CHART + INVENTORY SUMMARY */}
      <div style={styles.mainGrid}>
        <section style={styles.panel}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Sales Trend</h2>
              <p style={styles.sectionSubtitle}>
                Completed-order revenue over the selected period
              </p>
            </div>

            <div style={styles.chartIcon}>
              <TrendingUp size={20} color="#a78bfa" />
            </div>
          </div>

          {/* DATE RANGE FILTER */}
          <div style={styles.filterRow}>
            {[7, 30, 90].map((days) => (
              <button
                key={days}
                onClick={() => setSalesPeriod(days)}
                style={{
                  ...styles.filterButton,
                  ...(salesPeriod === days ? styles.activeFilter : {}),
                }}
              >
                {days} Days
              </button>
            ))}
          </div>

          <div style={styles.chartTotal}>{money(weeklyRevenue)}</div>
          <p style={styles.chartDescription}>
            Revenue generated in the last {salesPeriod} days
          </p>

          <SalesLineChart data={salesData} money={money} />

          <div style={styles.salesFooter}>
            <div>
              <span style={styles.footerLabel}>Average daily sales</span>
              <strong style={styles.footerValue}>
                {money(averageDailySales)}
              </strong>
            </div>

            <div style={{ textAlign: "right" }}>
              <span style={styles.footerLabel}>Period</span>
              <strong style={styles.footerValue}>
                Last {salesPeriod} days
              </strong>
            </div>
          </div>
        </section>

        <section style={styles.panel}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Inventory Summary</h2>
              <p style={styles.sectionSubtitle}>Current stock position</p>
            </div>
            <Boxes size={21} color="#a78bfa" />
          </div>

          <div style={styles.stockTotal}>
            {totalStock.toLocaleString("en-IN")}
            <span> Total units</span>
          </div>

          {[
            {
              label: "Healthy Stock",
              count: inventory.length - lowStockItems.length,
              color: "#34d399",
            },
            {
              label: "Low Stock",
              count: lowStockItems.length - outOfStockItems.length,
              color: "#fbbf24",
            },
            {
              label: "Out of Stock",
              count: outOfStockItems.length,
              color: "#f87171",
            },
          ].map((item) => (
            <div key={item.label} style={styles.stockRow}>
              <div style={styles.stockLabel}>
                <span style={{ ...styles.stockDot, background: item.color }} />
                <span>{item.label}</span>
              </div>
              <strong>{item.count}</strong>
            </div>
          ))}
        </section>
      </div>

      {/* RECENT ORDERS */}
      <section style={styles.panel}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Recent Orders</h2>
            <p style={styles.sectionSubtitle}>
              Latest customer transactions
            </p>
          </div>
          <ShoppingCart size={21} color="#a78bfa" />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Order ID", "Customer", "Date", "Amount", "Status"].map(
                  (heading) => (
                    <th key={heading} style={styles.th}>
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" style={styles.empty}>
                    No orders yet. Create your first order to see activity here.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td style={styles.td}>#{order.orderId}</td>
                    <td style={styles.td}>{order.customerName}</td>
                    <td style={styles.td}>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td style={styles.td}>{money(order.totalAmount)}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.status,
                          ...getStatusStyle(order.status),
                        }}
                      >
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

      {/* TOP PRODUCTS + LOW STOCK ALERTS */}
      <div style={styles.mainGrid}>
        <section style={styles.panel}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Top Selling Products</h2>
              <p style={styles.sectionSubtitle}>
                Based on non-cancelled order quantities
              </p>
            </div>
            <TrendingUp size={21} color="#34d399" />
          </div>

          {topProducts.length === 0 ? (
            <p style={styles.empty}>No sales data available yet.</p>
          ) : (
            topProducts.map((item, index) => (
              <div key={item.id} style={styles.productRow}>
                <div style={styles.productRank}>{index + 1}</div>
                <span style={styles.productName}>{item.name}</span>
                <strong style={styles.productQuantity}>
                  {item.quantity} units
                </strong>
              </div>
            ))
          )}
        </section>

        <section style={styles.panel}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Low Stock Alerts</h2>
              <p style={styles.sectionSubtitle}>
                Items that need attention
              </p>
            </div>
            <AlertTriangle size={21} color="#fbbf24" />
          </div>

          {lowStockItems.length === 0 ? (
            <p style={styles.empty}>
              No low-stock items. Everything looks good!
            </p>
          ) : (
            lowStockItems.slice(0, 5).map((item, index) => (
              <div key={item.id ?? index} style={styles.alertRow}>
                <div>
                  <p style={styles.productName}>
                    {item.productName ||
                      item.product?.name ||
                      `Product #${item.productId}`}
                  </p>
                  <p style={styles.alertSub}>
                    Reorder level: {item.reorderLevel}
                  </p>
                </div>

                <strong style={styles.alertQuantity}>
                  {item.stockQuantity} left
                </strong>
              </div>
            ))
          )}
        </section>
      </div>

      <p style={styles.footerNote}>
        Dashboard figures are calculated from your connected StoreOps database.
      </p>
    </div>
  );
}

const styles = {
  page: {
    color: "#e5e7eb",
    paddingBottom: "30px",
  },
  loading: {
    color: "#e5e7eb",
    padding: "30px",
  },
  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "25px",
  },
  title: {
    color: "#f8fafc",
    fontSize: "27px",
    marginBottom: "7px",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: "14px",
  },
  liveBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#153b34",
    color: "#34d399",
    padding: "8px 13px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 600,
  },
  liveDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#34d399",
  },
  error: {
    background: "#451f2a",
    color: "#fca5a5",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },
  statCard: {
    background: "#151d2d",
    border: "1px solid #293449",
    borderRadius: "13px",
    padding: "20px",
    minWidth: 0,
  },
  statTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },
  iconBox: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statTitle: {
    color: "#94a3b8",
    fontSize: "13px",
    marginBottom: "9px",
  },
  statValue: {
    color: "#f8fafc",
    fontSize: "25px",
    fontWeight: 700,
    overflowWrap: "anywhere",
  },
  statSubtitle: {
    color: "#64748b",
    fontSize: "12px",
    marginTop: "8px",
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
    gap: "18px",
    marginBottom: "20px",
  },
  panel: {
    background: "#151d2d",
    border: "1px solid #293449",
    borderRadius: "13px",
    padding: "21px",
    minWidth: 0,
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
  },
  sectionTitle: {
    color: "#f8fafc",
    fontSize: "16px",
    marginBottom: "6px",
  },
  sectionSubtitle: {
    color: "#94a3b8",
    fontSize: "12px",
  },
  chartIcon: {
    background: "#30264f",
    borderRadius: "9px",
    padding: "9px",
  },
  filterRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "20px",
  },
  filterButton: {
    border: "1px solid #293449",
    background: "#202b40",
    color: "#94a3b8",
    borderRadius: "7px",
    padding: "7px 13px",
    fontSize: "11px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  activeFilter: {
    background: "#30264f",
    border: "1px solid #8b5cf6",
    color: "#c4b5fd",
  },
  chartTotal: {
    color: "#f8fafc",
    fontSize: "27px",
    fontWeight: 700,
  },
  chartDescription: {
    color: "#64748b",
    fontSize: "11px",
    marginTop: "5px",
    marginBottom: "10px",
  },
  salesFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid #293449",
    paddingTop: "14px",
    marginTop: "8px",
    gap: "10px",
  },
  footerLabel: {
    display: "block",
    color: "#64748b",
    fontSize: "11px",
    marginBottom: "5px",
  },
  footerValue: {
    display: "block",
    color: "#e5e7eb",
    fontSize: "13px",
  },
  stockTotal: {
    color: "#f8fafc",
    fontSize: "27px",
    fontWeight: 700,
    marginBottom: "22px",
  },
  stockRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "13px 0",
    borderTop: "1px solid #293449",
    color: "#cbd5e1",
    fontSize: "13px",
  },
  stockLabel: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  stockDot: {
    width: "9px",
    height: "9px",
    borderRadius: "50%",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    minWidth: "550px",
  },
  th: {
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: 600,
    padding: "13px 12px",
    borderBottom: "1px solid #293449",
  },
  td: {
    color: "#e5e7eb",
    fontSize: "13px",
    padding: "15px 12px",
    borderBottom: "1px solid #293449",
  },
  status: {
    padding: "5px 9px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  empty: {
    color: "#94a3b8",
    padding: "20px 5px",
    fontSize: "13px",
  },
  productRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 0",
    borderBottom: "1px solid #293449",
  },
  productRank: {
    width: "28px",
    height: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#30264f",
    color: "#c4b5fd",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: 700,
  },
  productName: {
    color: "#e5e7eb",
    fontSize: "13px",
    flex: 1,
  },
  productQuantity: {
    color: "#34d399",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },
  alertRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "12px 0",
    borderBottom: "1px solid #293449",
  },
  alertSub: {
    color: "#64748b",
    fontSize: "11px",
    marginTop: "5px",
  },
  alertQuantity: {
    color: "#fbbf24",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },
  footerNote: {
    color: "#64748b",
    fontSize: "11px",
    textAlign: "right",
    marginTop: "15px",
  },
};

export default Dashboard;
