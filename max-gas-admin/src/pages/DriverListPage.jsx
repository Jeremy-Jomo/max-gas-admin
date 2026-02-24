import { useState, useEffect } from "react";
import { listDrivers, resetPassword } from "../services/adminService";
import TempPasswordModal from "../components/TempPasswordModal";

export default function DriverListPage() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [tempPassword, setTempPassword] = useState(null);
  const [resetting, setResetting] = useState(null);

  useEffect(() => {
    listDrivers()
      .then(setDrivers)
      .catch(() => setError("Failed to load drivers."))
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
      <h4 className="fw-bold mb-4" style={{ color: "#fd7e14" }}>
        Drivers
      </h4>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-2 align-items-end mb-3">
        <div className="col-md-6">
          <label className="form-label small mb-1">Search</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Search by name, plate, phone"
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
                <th className="small text-uppercase text-muted">Vehicle Plate</th>
                <th className="small text-uppercase text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers
                .filter((d) => {
                  const needle = (q || "").trim().toLowerCase();
                  if (!needle) return true;
                  const hay = [
                    d.full_name,
                    d.phone,
                    d.vehicle_number_plate,
                    d.id_number,
                  ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();
                  return hay.includes(needle);
                }).length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    No drivers found.
                  </td>
                </tr>
              ) : (
                drivers
                  .filter((d) => {
                    const needle = (q || "").trim().toLowerCase();
                    if (!needle) return true;
                    const hay = [
                      d.full_name,
                      d.phone,
                      d.vehicle_number_plate,
                      d.id_number,
                    ]
                      .filter(Boolean)
                      .join(" ")
                      .toLowerCase();
                    return hay.includes(needle);
                  })
                  .map((driver) => (
                  <tr key={driver.id}>
                    <td>{driver.full_name}</td>
                    <td>{driver.phone}</td>
                    <td>{driver.id_number}</td>
                    <td>{driver.vehicle_number_plate}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        disabled={resetting === driver.id}
                        onClick={() => handleReset(driver.id)}
                      >
                        {resetting === driver.id ? "Resetting..." : "Reset Password"}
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
