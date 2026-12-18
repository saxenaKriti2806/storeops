
import { useEffect, useState } from "react";
import { API } from "../api";
import {
  ShoppingCart,
  Package,
  Plus,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  Clock3,
  XCircle,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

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

  const getStatusIcon = (status) => {
    if (status === "COMPLETED") return <CheckCircle2 size={14} />;
    if (status === "CANCELLED") return <XCircle size={14} />;
    if (status === "CONFIRMED") return <CheckCircle2 size={14} />;
    return <Clock3 size={14} />;
  };

  return (
    <div className="dashboard-content orders-page">
      <div className="orders-page-heading">
        <div>
          <span className="orders-eyebrow">SALES MANAGEMENT</span>
          <h1>Orders</h1>
          <p>Manage customer orders and keep track of every transaction.</p>
        </div>

        <button
          type="button"
          className="orders-refresh-btn"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? "orders-spinning" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="orders-error">
          <XCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      <section className="orders-panel orders-create-panel">
        <div className="orders-panel-heading">
          <div className="orders-heading-icon">
            <ShoppingCart size={19} />
          </div>
          <div>
            <h2>Create New Order</h2>
            <p>Enter the customer, store and products for this order.</p>
          </div>
        </div>

        <form onSubmit={createOrder}>
          <div className="orders-form-grid">
            <label className="orders-field">
              <span>Customer</span>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
                className="orders-input"
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>

            <label className="orders-field">
              <span>Store</span>
              <select
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
                required
                className="orders-input"
              >
                <option value="">Select store</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="orders-items-heading">
            <div>
              <h3>Order items</h3>
              <p>Add one or more products to this order.</p>
            </div>
            <span className="orders-item-count">
              {items.length} {items.length === 1 ? "ITEM" : "ITEMS"}
            </span>
          </div>

          <div className="orders-item-list">
            {items.map((item, index) => (
              <div className="orders-item-row" key={index}>
                <div className="orders-item-number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <label className="orders-field orders-product-field">
                  <span>Product</span>
                  <select
                    value={item.productId}
                    onChange={(e) =>
                      updateItem(index, "productId", e.target.value)
                    }
                    required
                    className="orders-input"
                  >
                    <option value="">Select product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {money(p.price)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="orders-field orders-quantity-field">
                  <span>Quantity</span>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(index, "quantity", e.target.value)
                    }
                    required
                    className="orders-input"
                    placeholder="Quantity"
                  />
                </label>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="orders-remove-btn"
                    title="Remove product"
                    aria-label={`Remove product ${index + 1}`}
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="orders-form-footer">
            <button
              type="button"
              onClick={addItem}
              className="orders-add-btn"
            >
              <Plus size={16} />
              Add product
            </button>

            <button type="submit" className="orders-create-btn">
              <ShoppingCart size={16} />
              Create order
            </button>
          </div>
        </form>
      </section>

      <section className="orders-panel orders-list-panel">
        <div className="orders-panel-heading orders-list-heading">
          <div className="orders-heading-icon">
            <ClipboardList size={19} />
          </div>
          <div>
            <h2>All Orders</h2>
            <p>Your order history and transaction details.</p>
          </div>
          <span className="orders-total-count">{orders.length} orders</span>
        </div>

        {loading ? (
          <div className="orders-empty-state">
            <RefreshCw size={25} className="orders-spinning" />
            <p>Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty-state">
            <Package size={30} />
            <h3>No orders yet</h3>
            <p>Orders will appear here once you create them.</p>
          </div>
        ) : (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  {["Order ID", "Customer", "Date", "Items", "Total", "Status", "Action"].map((heading) => (
                    <th key={heading}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td className="orders-id-cell">#{order.orderId}</td>
                    <td className="orders-customer-cell">{order.customerName}</td>
                    <td>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>{order.items?.length || 0}</td>
                    <td className="orders-total-cell">{money(order.totalAmount)}</td>
                    <td>
                      <span className={`orders-status orders-status-${(order.status || "pending").toLowerCase()}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="orders-details-btn"
                      >
                        <Eye size={15} />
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
        <section className="orders-panel orders-details-panel">
          <div className="orders-details-heading">
            <div className="orders-panel-heading">
              <div className="orders-heading-icon">
                <ClipboardList size={19} />
              </div>
              <div>
                <h2>Order #{selectedOrder.orderId}</h2>
                <p>Review products and update order status.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="orders-close-btn"
              aria-label="Close order details"
            >
              <X size={18} />
            </button>
          </div>

          <div className="orders-detail-grid">
            <div className="orders-detail-card">
              <span>Customer</span>
              <strong>{selectedOrder.customerName}</strong>
            </div>
            <div className="orders-detail-card">
              <span>Current status</span>
              <strong>
                <span className={`orders-status orders-status-${(selectedOrder.status || "pending").toLowerCase()}`}>
                  {getStatusIcon(selectedOrder.status)}
                  {selectedOrder.status}
                </span>
              </strong>
            </div>
            <div className="orders-detail-card">
              <span>Order total</span>
              <strong className="orders-detail-total">{money(selectedOrder.totalAmount)}</strong>
            </div>
          </div>

          <div className="orders-detail-products">
            <h3>Products in this order</h3>
            {selectedOrder.items?.map((item, index) => (
              <div className="orders-detail-product" key={index}>
                <div className="orders-product-symbol">
                  <Package size={17} />
                </div>
                <div className="orders-product-info">
                  <strong>{item.productName}</strong>
                  <span>Quantity: {item.quantity}</span>
                </div>
                <strong className="orders-product-subtotal">{money(item.subtotal)}</strong>
              </div>
            ))}
          </div>

          {getNextStatuses(selectedOrder.status).length > 0 && (
            <div className="orders-status-actions">
              <span>Update order status</span>
              <div>
                {getNextStatuses(selectedOrder.status).map((status) => (
                  <button
                    type="button"
                    key={status}
                    onClick={() => updateStatus(selectedOrder.orderId, status)}
                    className={
                      status === "CANCELLED"
                        ? "orders-cancel-btn"
                        : "orders-confirm-btn"
                    }
                  >
                    {status === "CANCELLED" ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default Orders;
