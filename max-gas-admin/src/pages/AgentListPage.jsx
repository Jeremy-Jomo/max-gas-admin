import { useState, useEffect } from "react";
import { listAgents, resetPassword } from "../services/adminService";
import TempPasswordModal from "../components/TempPasswordModal";

export default function AgentListPage() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [tempPassword, setTempPassword] = useState(null);
  const [resetting, setResetting] = useState(null);

  useEffect(() => {
    listAgents()
      .then(setAgents)
      .catch(() => setError("Failed to load agents."))
      .finally(() => setLoading(false));
  }, []);

  async function handleReset(userId) {
    setResetting(userId);
    try {
      const data = await resetPassword(userId);
      setTempPassword(data.temp_password);
    } catch {
      alert("Failed to reset password.");
    } finally {
      setResetting(null);
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
      </div>
    );
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>
        Agents
      </h4>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-2 align-items-end mb-3">
        <div className="col-md-6">
          <label className="form-label small mb-1">Search</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Search by name, store number, phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead style={{ backgroundColor: "#f0f4ff" }}>
              <tr>
                <th className="small text-uppercase text-muted">Name</th>
                <th className="small text-uppercase text-muted">Phone</th>
                <th className="small text-uppercase text-muted">ID Number</th>
                <th className="small text-uppercase text-muted">Region</th>
                <th className="small text-uppercase text-muted">Shop Account</th>
                <th className="small text-uppercase text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {agents.filter((a) => {
                const needle = (q || "").trim().toLowerCase();
                if (!needle) return true;
                const hay = [
                  a.full_name,
                  a.phone,
                  a.shop_account_number,
                  a.region,
                  a.location_name,
                ]
                  .filter(Boolean)
                  .join(" ")
                  .toLowerCase();
                return hay.includes(needle);
              }).length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No agents found.
                  </td>
                </tr>
              ) : (
                agents
                  .filter((a) => {
                    const needle = (q || "").trim().toLowerCase();
                    if (!needle) return true;
                    const hay = [
                      a.full_name,
                      a.phone,
                      a.shop_account_number,
                      a.region,
                      a.location_name,
                    ]
                      .filter(Boolean)
                      .join(" ")
                      .toLowerCase();
                    return hay.includes(needle);
                  })
                  .map((agent) => (
                  <tr key={agent.id}>
                    <td>{agent.full_name}</td>
                    <td>{agent.phone}</td>
                    <td>{agent.id_number}</td>
                    <td>{agent.region}</td>
                    <td>{agent.shop_account_number}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        disabled={resetting === agent.id}
                        onClick={() => handleReset(agent.id)}
                      >
                        {resetting === agent.id ? "Resetting..." : "Reset Password"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TempPasswordModal
        password={tempPassword}
        onClose={() => setTempPassword(null)}
      />
    </div>
  );
}
