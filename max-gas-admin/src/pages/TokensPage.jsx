import { useState, useEffect } from "react";
import { listTokens } from "../services/adminService";

const PAGE_SIZE = 20;

const STATUS_BADGE = {
  AT_PLANT: "bg-secondary",
  WITH_DRIVER: "bg-primary",
  WITH_AGENT: "bg-success",
  CONSUMED: "bg-warning text-dark",
  RETURNED_EMPTY: "bg-danger",
};

export default function TokensPage() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({ status: "", product_sku: "" });

  function fetch(currentOffset) {
    setLoading(true);
    const params = { limit: PAGE_SIZE, offset: currentOffset };
    if (filters.status) params.status = filters.status;
    if (filters.product_sku) params.product_sku = filters.product_sku;

    listTokens(params)
      .then((data) => {
        setRows(data.results ?? data);
        setCount(data.count ?? (data.results ?? data).length);
      })
      .catch(() => setError("Failed to load tokens."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetch(offset); }, [offset]);

  function applyFilters(e) {
    e.preventDefault();
    setOffset(0);
    fetch(0);
  }

  function truncateUUID(code) {
    if (!code) return "—";
    return code.length > 12 ? code.slice(0, 8) + "..." : code;
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>Tokens</h4>

      <form onSubmit={applyFilters} className="row g-2 mb-3 align-items-end">
        <div className="col-auto">
          <label className="form-label small mb-1">Status</label>
          <select className="form-select form-select-sm" value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All</option>
            <option value="AT_PLANT">At Plant</option>
            <option value="WITH_DRIVER">With Driver</option>
            <option value="WITH_AGENT">With Agent</option>
            <option value="CONSUMED">Consumed</option>
            <option value="RETURNED_EMPTY">Returned Empty</option>
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">Product SKU</label>
          <input type="text" className="form-control form-control-sm" placeholder="e.g. 6KG"
            value={filters.product_sku}
            onChange={(e) => setFilters({ ...filters, product_sku: e.target.value })} />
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
                  <th className="small text-uppercase text-muted">Code</th>
                  <th className="small text-uppercase text-muted">Product SKU</th>
                  <th className="small text-uppercase text-muted">Status</th>
                  <th className="small text-uppercase text-muted">Location</th>
                  <th className="small text-uppercase text-muted">Agent / Driver ID</th>
                  <th className="small text-uppercase text-muted">Created</th>
                  <th className="small text-uppercase text-muted">Consumed At</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan="7" className="text-center text-muted py-4">No tokens found.</td></tr>
                ) : rows.map((t) => (
                  <tr key={t.code}>
                    <td className="small font-monospace" title={t.code}>{truncateUUID(t.code)}</td>
                    <td className="small">{t.product_sku}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[t.status] ?? "bg-secondary"}`}>
                        {t.status?.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="small">{t.location_type ?? "—"}</td>
                    <td className="small">{t.agent_id ?? t.driver_id ?? "—"}</td>
                    <td className="small">{t.created_at ? new Date(t.created_at).toLocaleDateString() : "—"}</td>
                    <td className="small">{t.consumed_at ? new Date(t.consumed_at).toLocaleDateString() : "—"}</td>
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
