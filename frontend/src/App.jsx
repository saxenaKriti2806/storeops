
import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import Stores from "./pages/Stores";

import "./App.css";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import Analytics from "./pages/Analytics";
function App() {
  const [activePage, setActivePage] = useState(() => {
    return localStorage.getItem("activePage") || "Dashboard";
  });

  useEffect(() => {
    localStorage.setItem("activePage", activePage);
  }, [activePage]);

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;
      case "Customers":
        return <Customers />;

      case "Products":
        return <Products />;
      case "Analytics":
        return <Analytics />;

      case "Inventory":
        return <Inventory />;

      case "Stores":
        return <Stores />;
      case "Orders":
        return <Orders />;

      default:
        return (
          <div className="dashboard-content">
            <h1>{activePage}</h1>
            <p>This module is coming soon.</p>
          </div>
        );
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        <Navbar />
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
