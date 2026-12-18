
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  User,
  Palette,
  Save,
  Check,
} from "lucide-react";

function getInitialSettings() {
  return {
    displayName: localStorage.getItem("storeops_display_name") || "Admin",
    role: localStorage.getItem("storeops_role") || "Store Manager",
    notifications: localStorage.getItem("storeops_notifications") !== "false",
    emailAlerts: localStorage.getItem("storeops_email_alerts") === "true",
    theme: localStorage.getItem("storeops_theme") || "dark",
  };
}

function Settings() {
  const [settings, setSettings] = useState(getInitialSettings);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.dataset.storeopsTheme = settings.theme;
  }, [settings.theme]);

  const update = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setError("");
  };

  const saveSettings = (event) => {
    event.preventDefault();

    const displayName = settings.displayName.trim();
    const role = settings.role.trim();

    if (!displayName || !role) {
      setError("Display name and role cannot be empty.");
      return;
    }

    const updatedSettings = {
      ...settings,
      displayName,
      role,
    };

    localStorage.setItem("storeops_display_name", displayName);
    localStorage.setItem("storeops_role", role);
    localStorage.setItem(
      "storeops_notifications",
      String(settings.notifications)
    );
    localStorage.setItem(
      "storeops_email_alerts",
      String(settings.emailAlerts)
    );
    localStorage.setItem("storeops_theme", settings.theme);

    setSettings(updatedSettings);

    document.documentElement.dataset.storeopsTheme = settings.theme;

    // Notify other components in the same browser tab
    window.dispatchEvent(new Event("storeops-settings-updated"));

    setSaved(true);
    setError("");
  };

  const card = {
    background: "var(--card-bg, rgba(255,255,255,0.035))",
    border: "1px solid var(--border-color, rgba(255,255,255,0.1))",
    borderRadius: 14,
    padding: 22,
    marginBottom: 18,
  };

  const label = {
    display: "block",
    marginBottom: 8,
    fontSize: 13,
    opacity: 0.75,
  };

  const input = {
    width: "100%",
    maxWidth: 420,
    padding: "11px 13px",
    borderRadius: 8,
    border: "1px solid var(--border-color, #444)",
    background: "var(--input-bg, transparent)",
    color: "inherit",
    outline: "none",
    fontSize: 14,
  };

  return (
    <section className="dashboard-content" style={{ maxWidth: 1000 }}>
      <div style={{ marginBottom: 26 }}>
        <h1 style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <SettingsIcon size={26} />
          Settings
        </h1>
        <p style={{ opacity: 0.7 }}>
          Manage your StoreOps workspace preferences.
        </p>
      </div>

      <form onSubmit={saveSettings}>
        <div style={card}>
          <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <User size={19} />
            Profile
          </h3>

          <div style={{ marginTop: 20 }}>
            <label style={label} htmlFor="displayName">
              Display name
            </label>
            <input
              id="displayName"
              style={input}
              value={settings.displayName}
              onChange={(e) => update("displayName", e.target.value)}
              placeholder="Your name"
              maxLength={60}
              required
            />
          </div>

          <div style={{ marginTop: 16 }}>
            <label style={label} htmlFor="role">
              Role
            </label>
            <input
              id="role"
              style={input}
              value={settings.role}
              onChange={(e) => update("role", e.target.value)}
              placeholder="Your role"
              maxLength={60}
              required
            />
          </div>
        </div>

        <div style={card}>
          <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Bell size={19} />
            Notifications
          </h3>

          {[
            [
              "notifications",
              "In-app notifications",
              "Enable or disable the notification indicator in the navbar.",
            ],
            [
              "emailAlerts",
              "Email alerts preference",
              "Save your preference for future email notification integration.",
            ],
          ].map(([key, title, description]) => (
            <label
              key={key}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
                padding: "15px 0",
                borderBottom:
                  "1px solid var(--border-color, rgba(255,255,255,0.08))",
                cursor: "pointer",
              }}
            >
              <span>
                <strong style={{ display: "block", fontSize: 14 }}>
                  {title}
                </strong>
                <small style={{ opacity: 0.65 }}>{description}</small>
              </span>

              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(e) => update(key, e.target.checked)}
                style={{
                  width: 18,
                  height: 18,
                  accentColor: "#19b6a4",
                }}
              />
            </label>
          ))}
        </div>

        <div style={card}>
          <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Palette size={19} />
            Appearance
          </h3>

          <label style={label} htmlFor="theme">
            Workspace theme
          </label>

          <select
            id="theme"
            style={input}
            value={settings.theme}
            onChange={(e) => update("theme", e.target.value)}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>

          <p style={{ fontSize: 12, opacity: 0.6, marginTop: 9 }}>
            Your selected theme is applied immediately and saved when you click
            Save Changes.
          </p>
        </div>

        {error && (
          <p role="alert" style={{ color: "#ef7777", marginBottom: 14 }}>
            {error}
          </p>
        )}

        {saved && (
          <p
            role="status"
            style={{ color: "#19b6a4", marginBottom: 14 }}
          >
            All preferences saved successfully.
          </p>
        )}

        <button
          type="submit"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 9,
            padding: "12px 20px",
            border: 0,
            borderRadius: 9,
            background: "#159f91",
            color: "white",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {saved ? <Check size={17} /> : <Save size={17} />}
          {saved ? "Settings saved" : "Save changes"}
        </button>
      </form>
    </section>
  );
}

export default Settings;
  