import { useEffect, useState } from "react";
import {
  createEmergencyContact,
  deleteEmergencyContact,
  listEmergencyContacts,
  updateEmergencyContact,
} from "../services/adminService";

export default function EmergencyContactsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newRow, setNewRow] = useState({
    name: "",
    phone: "",
    description: "",
    is_active: true,
  });

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const data = await listEmergencyContacts();
      setRows(data ?? []);
    } catch {
      setError("Failed to load emergency contacts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);
    try {
      const created = await createEmergencyContact({
        name: newRow.name,
        phone: newRow.phone,
        description: newRow.description,
        is_active: newRow.is_active,
      });
      setRows([created, ...rows]);
      setNewRow({ name: "", phone: "", description: "", is_active: true });
      setSuccess("Contact created.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to create contact."
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleSave(row) {
    setError("");
    setSuccess("");
    setSavingId(row.id);
    try {
      const updated = await updateEmergencyContact(row.id, {
        name: row.name,
        phone: row.phone,
        description: row.description,
        is_active: row.is_active,
      });
      setRows(rows.map((r) => (r.id === row.id ? updated : r)));
      setSuccess("Contact saved.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to save contact."
      );
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id) {
    const ok = window.confirm("Delete this emergency contact?");
    if (!ok) return;
    setError("");
    setSuccess("");
    setDeletingId(id);
    try {
      await deleteEmergencyContact(id);
      setRows(rows.filter((r) => r.id !== id));
      setSuccess("Contact deleted.");
    } catch {
      setError("Failed to delete contact.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
        <h4 className="fw-bold mb-0" style={{ color: "#3166eb" }}>
          Emergency Contacts
        </h4>
        <button
          type="button"
          className="btn btn-sm fw-bold text-white"
          style={{ backgroundColor: "#3166eb", border: "none", borderRadius: "10px" }}
          onClick={refresh}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card border-0 shadow-sm mb-3" style={{ borderRadius: "14px" }}>
        <div className="card-body p-4">
          <div className="fw-semibold mb-3">Add Contact</div>
          <form onSubmit={handleCreate} className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label small mb-1">Name</label>
              <input
                className="form-control form-control-sm"
                value={newRow.name}
                onChange={(e) => setNewRow({ ...newRow, name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Phone</label>
              <input
                className="form-control form-control-sm"
                value={newRow.phone}
                onChange={(e) => setNewRow({ ...newRow, phone: e.target.value })}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small mb-1">Description</label>
              <input
                className="form-control form-control-sm"
                value={newRow.description}
                onChange={(e) => setNewRow({ ...newRow, description: e.target.value })}
                placeholder="Optional"
              />
            </div>
            <div className="col-md-1">
              <div className="form-check form-switch mt-4">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={newRow.is_active}
                  onChange={(e) => setNewRow({ ...newRow, is_active: e.target.checked })}
                />
              </div>
            </div>
            <div className="col-md-1 d-grid">
              <button
                className="btn btn-sm fw-bold text-white"
                style={{ backgroundColor: "#fd7e14", border: "none", borderRadius: "10px" }}
                disabled={creating}
                type="submit"
              >
                {creating ? "Adding..." : "Add"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
        </div>
      ) : (
        <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ backgroundColor: "#f0f4ff" }}>
                <tr>
                  <th className="small text-uppercase text-muted">Name</th>
                  <th className="small text-uppercase text-muted">Phone</th>
                  <th className="small text-uppercase text-muted">Description</th>
                  <th className="small text-uppercase text-muted">Active</th>
                  <th className="small text-uppercase text-muted">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No contacts yet.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id}>
                      <td style={{ minWidth: 160 }}>
                        <input
                          className="form-control form-control-sm"
                          value={r.name ?? ""}
                          onChange={(e) =>
                            setRows(rows.map((x) => (x.id === r.id ? { ...x, name: e.target.value } : x)))
                          }
                        />
                      </td>
                      <td style={{ minWidth: 140 }}>
                        <input
                          className="form-control form-control-sm"
                          value={r.phone ?? ""}
                          onChange={(e) =>
                            setRows(rows.map((x) => (x.id === r.id ? { ...x, phone: e.target.value } : x)))
                          }
                        />
                      </td>
                      <td style={{ minWidth: 220 }}>
                        <input
                          className="form-control form-control-sm"
                          value={r.description ?? ""}
                          onChange={(e) =>
                            setRows(
                              rows.map((x) => (x.id === r.id ? { ...x, description: e.target.value } : x))
                            )
                          }
                        />
                      </td>
                      <td>
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={Boolean(r.is_active)}
                            onChange={(e) =>
                              setRows(rows.map((x) => (x.id === r.id ? { ...x, is_active: e.target.checked } : x)))
                            }
                          />
                        </div>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            disabled={savingId === r.id}
                            onClick={() => handleSave(r)}
                          >
                            {savingId === r.id ? "Saving..." : "Save"}
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            disabled={deletingId === r.id}
                            onClick={() => handleDelete(r.id)}
                          >
                            {deletingId === r.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

