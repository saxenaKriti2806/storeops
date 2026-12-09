
import { Search, Bell, ChevronDown } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-heading">
        <h2>Dashboard</h2>
        <p>Welcome back! Here's what's happening with your store.</p>
      </div>

      <div className="navbar-actions">
        <div className="search-box">
          <Search size={18} />
          <input type="text" placeholder="Search anything..." />
        </div>

        <button className="notification-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="profile">
          <div className="profile-avatar">KS</div>
          <div className="profile-info">
            <strong>Admin</strong>
            <span>Store Manager</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
