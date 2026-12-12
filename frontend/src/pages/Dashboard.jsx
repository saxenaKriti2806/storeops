
import { useEffect, useState } from "react";

import {
  Package,
  ArrowDownRight,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react";

import StatCard from "../components/StatCard";

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/products");

        if (!response.ok) {
          throw new Error("Unable to fetch products");
        }

        const data = await response.json();
        setProducts(data);
      } catch {
        setError("Could not load dashboard data. Please check the backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + Number(product.quantity || 0),
    0
  );

  const lowStockProducts = products.filter(
    (product) => Number(product.quantity) > 0 &&
      Number(product.quantity) <= 10
  );

  const outOfStockProducts = products.filter(
    (product) => Number(product.quantity) === 0
  );

  const inStockProducts = products.filter(
    (product) => Number(product.quantity) > 10
  );

  const stats = [
    {
      title: "Total Products",
      value: loading ? "..." : totalProducts.toLocaleString("en-IN"),
      change: "Live inventory",
      icon: Package,
      color: "purple",
    },
    {
      title: "Total Stock",
      value: loading ? "..." : totalStock.toLocaleString("en-IN"),
      change: "Total units",
      icon: Package,
      color: "blue",
    },
    {
      title: "Low Stock",
      value: loading ? "..." : lowStockProducts.length,
      change: "10 or fewer units",
      icon: ArrowDownRight,
      color: "orange",
    },
    {
      title: "Out of Stock",
      value: loading ? "..." : outOfStockProducts.length,
      change: "Needs restocking",
      icon: AlertTriangle,
      color: "green",
    },
  ];

  const recentProducts = [...products]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 5);

  const getPercentage = (count) => {
    if (totalProducts === 0) return 0;
    return (count / totalProducts) * 100;
  };

  return (
    <div className="dashboard-content">

      {error && <p style={{ color: "#dc2626" }}>{error}</p>}

      <div className="stats-grid">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="dashboard-grid">

        <section className="content-card orders-card">
          <div className="section-header">
            <div>
              <h3>Recent Products</h3>
              <p>Latest products added to your inventory</p>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Quantity</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4">Loading products...</td>
                  </tr>
                ) : recentProducts.length > 0 ? (
                  recentProducts.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.sku}</td>
                      <td>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>
                      <td>{product.quantity}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">No products found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="content-card inventory-card">
          <div className="section-header">
            <div>
              <h3>Inventory Overview</h3>
              <p>Product stock status</p>
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <Package size={19} />
              <span>In Stock</span>
              <strong>{loading ? "..." : inStockProducts.length}</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill in-stock"
                style={{ width: `${getPercentage(inStockProducts.length)}%` }}
              />
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <ArrowDownRight size={19} />
              <span>Low Stock</span>
              <strong>{loading ? "..." : lowStockProducts.length}</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill low-stock"
                style={{ width: `${getPercentage(lowStockProducts.length)}%` }}
              />
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <ArrowUpRight size={19} />
              <span>Out of Stock</span>
              <strong>{loading ? "..." : outOfStockProducts.length}</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill out-stock"
                style={{ width: `${getPercentage(outOfStockProducts.length)}%` }}
              />
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

export default Dashboard;
