
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  UserRound,
  AlertTriangle,
  Contact,
} from "lucide-react";
import { API } from "../api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const initialForm = {
    name: "",
    email: "",
    phone: "",
    address: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/customers`);

      if (!response.ok) {
        throw new Error("Failed to fetch customers");
      }

      const data = await response.json();
      setCustomers(data);
      setError("");
    } catch (err) {
      setError("Unable to load customers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const stats = useMemo(() => ({
    total: customers.length,
    withEmail: customers.filter((customer) => customer.email).length,
    withPhone: customers.filter((customer) => customer.phone).length,
    withAddress: customers.filter((customer) => customer.address?.trim()).length,
  }), [customers]);

  const filteredCustomers = customers.filter((customer) => {
    const search = searchTerm.toLowerCase();

    return (
      String(customer.name || "").toLowerCase().includes(search) ||
      String(customer.email || "").toLowerCase().includes(search) ||
      String(customer.phone || "").toLowerCase().includes(search) ||
      String(customer.address || "").toLowerCase().includes(search) ||
      String(customer.id).includes(search)
    );
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (customer) => {
    setEditingId(customer.id);

    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    });

    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(
        editingId
          ? `${API}/customers/${editingId}`
          : `${API}/customers`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save customer");
      }

      const wasEditing = Boolean(editingId);

      handleCancel();
      await fetchCustomers();

      alert(
        wasEditing
          ? "Customer updated successfully!"
          : "Customer added successfully!"
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      setDeletingId(id);

      const response = await fetch(`${API}/customers/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete customer");
      }

      await fetchCustomers();
      alert("Customer deleted successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="dashboard-content customers-page">
      <div className="customers-header">
        <div>
          <div className="customers-eyebrow">
            <Users size={15} />
            CUSTOMER MANAGEMENT
          </div>

          <h1>Customers</h1>
          <p>Build stronger relationships with your customer community.</p>
        </div>

        <div className="customers-header-actions">
          <button
            className="customers-refresh-btn"
            onClick={fetchCustomers}
            disabled={loading}
            title="Refresh customers"
          >
            <RefreshCw
              size={16}
              className={loading ? "customers-spinning" : ""}
            />
          </button>

          <button
            className="customers-add-btn"
            onClick={showForm ? handleCancel : () => setShowForm(true)}
          >
            {showForm ? <X size={17} /> : <UserPlus size={17} />}
            {showForm ? "Close Form" : "Add Customer"}
          </button>
        </div>
      </div>

      <div className="customers-stats-grid">
        <div className="customers-stat-card">
          <div className="customers-stat-top">
            <span>Total Customers</span>
            <div className="customers-stat-icon teal">
              <Users size={19} />
            </div>
          </div>
          <h2>{stats.total.toLocaleString("en-IN")}</h2>
          <p>Registered customer profiles</p>
        </div>

        <div className="customers-stat-card">
          <div className="customers-stat-top">
            <span>Email Contacts</span>
            <div className="customers-stat-icon blue">
              <Mail size={19} />
            </div>
          </div>
          <h2>{stats.withEmail}</h2>
          <p>Profiles with email addresses</p>
        </div>

        <div className="customers-stat-card">
          <div className="customers-stat-top">
            <span>Phone Contacts</span>
            <div className="customers-stat-icon green">
              <Phone size={19} />
            </div>
          </div>
          <h2>{stats.withPhone}</h2>
          <p>Profiles with phone numbers</p>
        </div>

        <div className="customers-stat-card">
          <div className="customers-stat-top">
            <span>Address Details</span>
            <div className="customers-stat-icon amber">
              <MapPin size={19} />
            </div>
          </div>
          <h2>{stats.withAddress}</h2>
          <p>Profiles with saved addresses</p>
        </div>
      </div>

      {showForm && (
        <div className="customers-form-card">
          <div className="customers-form-heading">
            <div>
              <h2>{editingId ? "Edit Customer" : "Add New Customer"}</h2>
              <p>
                {editingId
                  ? "Update the contact information for this customer."
                  : "Enter customer details to create a new profile."}
              </p>
            </div>

            <button
              className="customers-close-btn"
              onClick={handleCancel}
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="customers-form">
            <div className="customers-field">
              <label>Customer Name</label>
              <input
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                maxLength="100"
                required
              />
            </div>

            <div className="customers-field">
              <label>Email Address</label>
              <input
                name="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="customers-field">
              <label>Phone Number</label>
              <input
                name="phone"
                type="tel"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleChange}
                maxLength="15"
                required
              />
            </div>

            <div className="customers-field">
              <label>Address</label>
              <input
                name="address"
                placeholder="Enter customer address"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="customers-form-actions">
              <button
                type="button"
                className="customers-cancel-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="customers-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Customer"
                    : "Create Customer"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="customers-table-card">
        <div className="customers-table-heading">
          <div>
            <h2>Customer Directory</h2>
            <p>View and manage your registered customers</p>
          </div>

          <span className="customers-record-count">
            {filteredCustomers.length} customers
          </span>
        </div>

        <div className="customers-toolbar">
          <div className="customers-search">
            <Search size={17} />
            <input
              placeholder="Search by name, email, phone or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <div className="customers-message customers-error">
            <AlertTriangle size={19} />
            <span>{error}</span>
            <button onClick={fetchCustomers}>Try again</button>
          </div>
        ) : loading ? (
          <div className="customers-message">
            <RefreshCw size={19} className="customers-spinning" />
            Loading customers...
          </div>
        ) : (
          <div className="customers-table-wrap">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>CUSTOMER</th>
                  <th>EMAIL ADDRESS</th>
                  <th>PHONE NUMBER</th>
                  <th>ADDRESS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customers-name-cell">
                        <div className="customers-avatar">
                          <UserRound size={18} />
                        </div>

                        <div>
                          <strong>{customer.name}</strong>
                          <span>Customer #{customer.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="customers-contact-cell">
                        <Mail size={14} />
                        <span>{customer.email}</span>
                      </div>
                    </td>

                    <td>
                      <div className="customers-contact-cell">
                        <Phone size={14} />
                        <span>{customer.phone}</span>
                      </div>
                    </td>

                    <td>
                      <div className="customers-address-cell">
                        <MapPin size={14} />
                        <span>{customer.address || "Not provided"}</span>
                      </div>
                    </td>

                    <td>
                      <div className="customers-row-actions">
                        <button
                          className="customers-edit-btn"
                          onClick={() => handleEdit(customer)}
                          title="Edit customer"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          className="customers-delete-btn"
                          onClick={() => handleDelete(customer.id)}
                          disabled={deletingId === customer.id}
                          title="Delete customer"
                        >
                          <Trash2 size={14} />
                          {deletingId === customer.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      <div className="customers-empty">
                        <Contact size={30} />
                        <strong>No customers found</strong>
                        <span>
                          Try changing your search or add a new customer.
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Customers;
