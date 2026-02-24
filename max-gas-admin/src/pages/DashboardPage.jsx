import { useState, useEffect } from "react";
import { getOverview } from "../services/adminService";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getOverview()
      .then(setStats)
      .catch(() => setError("Failed to load dashboard data."));
  }, []);

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (!stats) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
      </div>
    );
  }

  const cards = [
    { label: "Admins", value: stats.users_by_role?.ADMIN ?? 0, color: "#3166eb" },
    { label: "Agents", value: stats.users_by_role?.AGENT ?? 0, color: "#198754" },
    { label: "Drivers", value: stats.users_by_role?.DRIVER ?? 0, color: "#fd7e14" },
    { label: "Customers", value: stats.users_by_role?.CUSTOMER ?? 0, color: "#6f42c1" },
    { label: "Sales Today", value: stats.sales_today ?? 0, color: "#0dcaf0" },
    { label: "Revenue Today (KES)", value: stats.revenue_paid_today_kes ?? 0, color: "#dc3545" },
  ];

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>
        Dashboard
      </h4>
      <div className="row g-3">
        {cards.map((card) => (
          <div key={card.label} className="col-sm-6 col-lg-4">
            <div
              className="card border-0 shadow-sm h-100"
              style={{ borderRadius: "14px" }}
            >
              <div className="card-body text-center py-4">
                <p className="text-muted small text-uppercase mb-1">
                  {card.label}
                </p>
                <h2 className="fw-bold mb-0" style={{ color: card.color }}>
                  {card.value}
                </h2>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
