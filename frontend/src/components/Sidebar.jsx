
import {
  LayoutDashboard,
  Package,
  Store,
  Boxes,
  Users,
  ShoppingCart,
  BarChart3,
  Settings,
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
        <div className="brand-icon">S</div>
        <h2>StoreOps</h2>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.name}
              onClick={() => onNavigate(item.name)}
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button type="button" className="menu-item">
          <Settings size={19} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
