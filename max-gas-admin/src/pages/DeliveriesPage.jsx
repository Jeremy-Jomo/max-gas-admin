import { useState, useEffect } from "react";
import { listDeliveries } from "../services/adminService";

const PAGE_SIZE = 20;

export default function DeliveriesPage() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({ start: "", end: "" });

  function fetch(currentOffset) {
    setLoading(true);
    const params = { limit: PAGE_SIZE, offset: currentOffset };
    if (filters.start) params.start = filters.start;
    if (filters.end) params.end = filters.end;

    listDeliveries(params)
      .then((data) => {
        setRows(data.results ?? data);
        setCount(data.count ?? (data.results ?? data).length);
      })
      .catch(() => setError("Failed to load deliveries."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetch(offset); }, [offset]);

  function applyFilters(e) {
    e.preventDefault();
    setOffset(0);
    fetch(0);
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>Deliveries</h4>

      <form onSubmit={applyFilters} className="row g-2 mb-3 align-items-end">
        <div className="col-auto">
          <label className="form-label small mb-1">Start Date</label>
          <input type="date" className="form-control form-control-sm" value={filters.start}
            onChange={(e) => setFilters({ ...filters, start: e.target.value })} />
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">End Date</label>
          <input type="date" className="form-control form-control-sm" value={filters.end}
            onChange={(e) => setFilters({ ...filters, end: e.target.value })} />
        </div>
        <div className="col-auto">
          <button type="submit" className="btn btn-sm text-white" style={{ backgroundColor: "#3166eb" }}>Filter</button>
        </div>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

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
                  <th className="small text-uppercase text-muted">Date</th>
                  <th className="small text-uppercase text-muted">Driver Phone</th>
                  <th className="small text-uppercase text-muted">Agent Phone</th>
                  <th className="small text-uppercase text-muted">Items</th>
                  <th className="small text-uppercase text-muted">Empties 6kg</th>
                  <th className="small text-uppercase text-muted">Empties 13kg</th>
                  <th className="small text-uppercase text-muted">Notes</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan="7" className="text-center text-muted py-4">No deliveries found.</td></tr>
                ) : rows.map((d) => (
                  <tr key={d.id}>
                    <td className="small">{new Date(d.created_at ?? d.date).toLocaleDateString()}</td>
                    <td className="small">{d.driver_phone ?? d.driver}</td>
                    <td className="small">{d.agent_phone ?? d.agent}</td>
                    <td className="small">
                      {(d.items ?? []).map((i, idx) => (
                        <span key={idx}>{i.product_sku} x{i.qty_delivered ?? i.quantity}{idx < d.items.length - 1 ? ", " : ""}</span>
                      ))}
                      {(!d.items || d.items.length === 0) && "—"}
                    </td>
                    <td className="small">{d.empties_6kg ?? 0}</td>
                    <td className="small">{d.empties_13kg ?? 0}</td>
                    <td className="small">{d.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-between align-items-center p-3">
            <small className="text-muted">{count} total</small>
            <div className="btn-group btn-group-sm">
              <button className="btn btn-outline-secondary" disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Prev</button>
              <button className="btn btn-outline-secondary" disabled={offset + PAGE_SIZE >= count}
                onClick={() => setOffset(offset + PAGE_SIZE)}>Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
