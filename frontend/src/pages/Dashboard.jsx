
import {
  Package,
  ShoppingCart,
  Users,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

import StatCard from "../components/StatCard";

function Dashboard() {
  const stats = [
    {
      title: "Total Products",
      value: "1,250",
      change: "+12.5%",
      icon: Package,
      color: "purple",
    },
    {
      title: "Total Orders",
      value: "856",
      change: "+8.2%",
      icon: ShoppingCart,
      color: "blue",
    },
    {
      title: "Total Customers",
      value: "2,450",
      change: "+15.3%",
      icon: Users,
      color: "orange",
    },
    {
      title: "Total Revenue",
      value: "₹4,85,000",
      change: "+10.8%",
      icon: IndianRupee,
      color: "green",
    },
  ];

  const orders = [
    { id: "#ORD-001", customer: "Rahul Sharma", amount: "₹2,500", status: "Completed" },
    { id: "#ORD-002", customer: "Priya Verma", amount: "₹1,800", status: "Pending" },
    { id: "#ORD-003", customer: "Aman Gupta", amount: "₹3,200", status: "Processing" },
    { id: "#ORD-004", customer: "Neha Singh", amount: "₹950", status: "Completed" },
  ];

  return (
    <div className="dashboard-content">

      <div className="stats-grid">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="dashboard-grid">

        <section className="content-card orders-card">
          <div className="section-header">
            <div>
              <h3>Recent Orders</h3>
              <p>Overview of your latest orders</p>
            </div>
            <button className="view-all-btn">View All</button>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.amount}</td>
                    <td>
                      <span className={`status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="content-card inventory-card">
          <div className="section-header">
            <div>
              <h3>Inventory Overview</h3>
              <p>Current stock status</p>
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <Package size={19} />
              <span>In Stock</span>
              <strong>850</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill in-stock"></div>
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <ArrowDownRight size={19} />
              <span>Low Stock</span>
              <strong>120</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill low-stock"></div>
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <ArrowUpRight size={19} />
              <span>Out of Stock</span>
              <strong>35</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill out-stock"></div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

export default Dashboard;
