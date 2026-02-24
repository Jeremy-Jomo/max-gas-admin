import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const sections = [
  {
    title: "Users",
    links: [
      { to: "/", label: "Dashboard" },
      { to: "/agents/create", label: "Create Agent" },
      { to: "/drivers/create", label: "Create Driver" },
      { to: "/agents", label: "Agents" },
      { to: "/drivers", label: "Drivers" },
    ],
  },
  {
    title: "Operations",
    links: [
      { to: "/reports", label: "Reports" },
      { to: "/sales", label: "Sales" },
      { to: "/payments", label: "Payments" },
      { to: "/deliveries", label: "Deliveries" },
      { to: "/commissions", label: "Commissions" },
    ],
  },
  {
    title: "Inventory",
    links: [
      { to: "/inventory/balances", label: "Stock Balances" },
      { to: "/inventory/ledger", label: "Stock Ledger" },
      { to: "/inventory/tokens", label: "Tokens" },
      { to: "/inventory/issue", label: "Issue Tokens" },
      { to: "/inventory/issue-driver-stock", label: "Issue Driver Stock" },
      { to: "/inventory/low-stock", label: "Low Stock" },
    ],
  },
  {
    title: "Settings",
    links: [
      { to: "/loyalty", label: "Loyalty Settings" },
      { to: "/settings/emergency-contacts", label: "Emergency Contacts" },
      { to: "/settings/agent-overrides", label: "Agent Overrides" },
    ],
  },
];

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <div
      className="app-sidebar d-flex flex-column vh-100 text-white p-3"
      style={{ width: 250, backgroundColor: "#3166eb", flexShrink: 0, overflowY: "auto" }}
    >
      <h5 className="fw-bold mb-4 px-2">Max Gas Admin</h5>

      <nav className="flex-grow-1">
        {sections.map((section) => (
          <div key={section.title} className="mb-3">
            <div className="text-uppercase small fw-semibold px-3 mb-1" style={{ fontSize: "0.7rem", opacity: 0.6 }}>
              {section.title}
            </div>
            {section.links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `d-block px-3 py-2 rounded mb-1 text-decoration-none ${
                    isActive ? "text-white fw-semibold" : "text-white-50"
                  }`
                }
                style={({ isActive }) =>
                  isActive ? { backgroundColor: "rgba(255,255,255,0.15)" } : {}
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <button
        onClick={logout}
        className="btn btn-outline-light btn-sm mt-auto"
      >
        Logout
      </button>
    </div>
  );
}
