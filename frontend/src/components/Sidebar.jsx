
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

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">S</div>
        <h2>StoreOps</h2>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item, index) => {
          const Icon = item.icon;

          return (
            <a
              href="#"
              key={item.name}
              className={`menu-item ${index === 0 ? "active" : ""}`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </a>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <a href="#" className="menu-item">
          <Settings size={19} />
          <span>Settings</span>
        </a>
      </div>
    </aside>
  );
}

export default Sidebar;
