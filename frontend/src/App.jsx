
import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import Stores from "./pages/Stores";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState(() => {
    return localStorage.getItem("activePage") || "Dashboard";
  });

  // Save the currently selected page
  useEffect(() => {
    localStorage.setItem("activePage", activePage);
  }, [activePage]);

  // Apply the saved theme whenever the app loads
  useEffect(() => {
    const savedTheme = localStorage.getItem("storeops_theme") || "dark";
    document.documentElement.dataset.storeopsTheme = savedTheme;
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;
      case "Products":
        return <Products />;
      case "Inventory":
        return <Inventory />;
      case "Stores":
        return <Stores />;
      case "Customers":
        return <Customers />;
      case "Orders":
        return <Orders />;
      case "Analytics":
        return <Analytics />;
      case "Settings":
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <main className="main-content">
        <Navbar onNavigate={setActivePage} />
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
