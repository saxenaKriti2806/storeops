
import { useEffect, useRef, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  X,
  Package,
  Users,
  Store,
  ShoppingCart,
} from "lucide-react";
import { API } from "../api";

const searchGroups = [
  {
    key: "Products",
    endpoint: "/products",
    icon: Package,
    fields: ["name", "productName", "sku", "description", "id"],
  },
  {
    key: "Customers",
    endpoint: "/customers",
    icon: Users,
    fields: ["name", "customerName", "email", "phone", "id"],
  },
  {
    key: "Stores",
    endpoint: "/stores",
    icon: Store,
    fields: ["name", "storeName", "location", "address", "id"],
  },
  {
    key: "Orders",
    endpoint: "/orders",
    icon: ShoppingCart,
    fields: ["id", "orderNumber", "status", "customerName"],
  },
];

function getItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.customers)) return data.customers;
  if (Array.isArray(data?.stores)) return data.stores;
  if (Array.isArray(data?.orders)) return data.orders;
  return [];
}

function getProfile() {
  return {
    displayName: localStorage.getItem("storeops_display_name") || "Admin",
    role: localStorage.getItem("storeops_role") || "Store Manager",
    notifications:
      localStorage.getItem("storeops_notifications") !== "false",
  };
}

function Navbar({ onNavigate }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(getProfile);
  const searchRef = useRef(null);

  // Keep Navbar profile synchronized with Settings
  useEffect(() => {
    const updateProfile = () => setProfile(getProfile());

    window.addEventListener("storeops-settings-updated", updateProfile);
    window.addEventListener("storage", updateProfile);

    return () => {
      window.removeEventListener("storeops-settings-updated", updateProfile);
      window.removeEventListener("storage", updateProfile);
    };
  }, []);

  // Global search
  useEffect(() => {
    const term = query.trim();

    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);

      const responses = await Promise.allSettled(
        searchGroups.map(async (group) => {
          const response = await fetch(`${API}${group.endpoint}`, {
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`${group.key} request failed`);
          }

          const data = await response.json();
          return { group, items: getItems(data) };
        })
      );

      if (cancelled) return;

      const matches = [];

      responses.forEach((response) => {
        if (response.status !== "fulfilled") return;

        const { group, items } = response.value;
        const termLower = term.toLocaleLowerCase();

        items.forEach((item) => {
          const matched = group.fields.some((field) =>
            String(item?.[field] ?? "")
              .toLocaleLowerCase()
              .includes(termLower)
          );

          if (matched) {
            matches.push({
              ...item,
              _category: group.key,
              _label:
                item.name ||
                item.productName ||
                item.customerName ||
                item.storeName ||
                item.orderNumber ||
                `#${item.id}`,
              _subtitle:
                item.sku ||
                item.email ||
                item.location ||
                item.status ||
                "",
            });
          }
        });
      });

      setResults(matches.slice(0, 12));
      setLoading(false);
    }, 300);

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  // Keyboard shortcut
  useEffect(() => {
    const handleKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        setOpen(true);
      }

      if (event.key === "Escape") {
        setOpen(false);
        searchRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const selectResult = (result) => {
    onNavigate?.(result._category);
    setQuery("");
    setResults([]);
    setOpen(false);
  };

  const initials =
    profile.displayName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "A";

  return (
    <header className="navbar">
      <div className="navbar-context">
        <span className="navbar-context-label">STOREOPS</span>
        <span className="navbar-context-divider">/</span>
        <span className="navbar-context-current">Workspace</span>
      </div>

      <div className="navbar-actions">
        <div className="search-box" style={{ position: "relative" }}>
          <Search size={17} />

          <input
            ref={searchRef}
            type="text"
            placeholder="Search products, customers, orders..."
            aria-label="Search all records"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              style={{
                background: "none",
                border: 0,
                cursor: "pointer",
                color: "inherit",
              }}
            >
              <X size={15} />
            </button>
          )}

          <span className="search-shortcut">⌘ K</span>

          {open && query.trim().length >= 2 && (
            <div className="global-search-results">
              {loading ? (
                <p className="global-search-message">Searching records...</p>
              ) : results.length === 0 ? (
                <p className="global-search-message">
                  No matching records found.
                </p>
              ) : (
                <>
                  <p className="global-search-heading">SEARCH RESULTS</p>

                  {results.map((result, index) => {
                    const Icon =
                      searchGroups.find(
                        (group) => group.key === result._category
                      )?.icon || Search;

                    return (
                      <button
                        type="button"
                        className="global-search-result"
                        key={`${result._category}-${result.id ?? index}`}
                        onClick={() => selectResult(result)}
                      >
                        <span className="global-search-icon">
                          <Icon size={17} />
                        </span>

                        <span className="global-search-result-copy">
                          <strong>{result._label}</strong>
                          <small>{result._subtitle || result._category}</small>
                        </span>

                        <span className="global-search-category">
                          {result._category}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="notification-btn"
          aria-label="Notifications"
          title={
            profile.notifications
              ? "Notifications enabled"
              : "Notifications disabled"
          }
        >
          <Bell size={19} />
          {profile.notifications && <span className="notification-dot" />}
        </button>

        <button
          type="button"
          className="navbar-profile"
          onClick={() => onNavigate?.("Settings")}
          title="Open profile settings"
          style={{
            border: 0,
            background: "transparent",
            color: "inherit",
            cursor: "pointer",
            font: "inherit",
            textAlign: "left",
          }}
        >
          <div className="profile-avatar">{initials}</div>

          <div className="profile-info">
            <strong>{profile.displayName}</strong>
            <span>{profile.role}</span>
          </div>

          <ChevronDown size={15} className="profile-chevron" />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
