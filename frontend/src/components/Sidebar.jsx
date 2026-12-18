
import {
  LayoutDashboard, Package, Store, Boxes, Users, ShoppingCart,
  BarChart3, Settings, ChevronRight, Command, Sparkles,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Products", icon: Package },
  { name: "Stores", icon: Store },
  { name: "Inventory", icon: Boxes },
  { name: "Customers", icon: Users },
  { name: "Orders", icon: ShoppingCart },
  { name: "Analytics", icon: BarChart3 },
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon"><Command size={22} strokeWidth={2.3} /></div>
        <div className="brand-copy">
          <h2>StoreOps<span>.</span></h2>
          <span>RETAIL INTELLIGENCE</span>
        </div>
      </div>

      <button type="button" className="sidebar-workspace">
        <div className="workspace-avatar"><Command size={17} /></div>
        <div className="workspace-copy">
          <span>WORKSPACE</span>
          <strong>My Workspace</strong>
        </div>
        <ChevronRight size={16} />
      </button>

      <div className="sidebar-section">
        <p className="menu-label">MAIN MENU</p>
        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                type="button"
                key={item.name}
                onClick={() => onNavigate(item.name)}
                className={`menu-item ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.9} />
                <span>{item.name}</span>
                {isActive && <span className="active-indicator" />}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-spacer" />

      <div className="sidebar-bottom">
        <div className="sidebar-upgrade">
          <div className="upgrade-icon"><Sparkles size={17} /></div>
          <strong>StoreOps Insights</strong>
          <p>Turn your store data into smarter decisions.</p>
          <span>RETAIL ANALYTICS</span>
        </div>

        <p className="menu-label">PREFERENCES</p>
        <button
          type="button"
          onClick={() => onNavigate("Settings")}
          className={`menu-item settings-item ${activePage === "Settings" ? "active" : ""}`}
          aria-current={activePage === "Settings" ? "page" : undefined}
        >
          <Settings size={18} strokeWidth={1.9} />
          <span>Settings</span>
          {activePage === "Settings" && <span className="active-indicator" />}
        </button>

        <div className="sidebar-user">
          <div className="profile-avatar">A</div>
          <div className="sidebar-user-info">
            <strong>Admin</strong>
            <span>Store Manager</span>
          </div>
          <ChevronRight size={16} />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
