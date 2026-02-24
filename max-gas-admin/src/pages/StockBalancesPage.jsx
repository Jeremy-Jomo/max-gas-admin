import { useState, useEffect } from "react";
import { listAgents, listDrivers, listStockBalances } from "../services/adminService";

const PAGE_SIZE = 20;

export default function StockBalancesPage() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastRefreshedAt, setLastRefreshedAt] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [agentsById, setAgentsById] = useState({});
  const [driversById, setDriversById] = useState({});

  const [filters, setFilters] = useState({ location_type: "", product_sku: "" });

  useEffect(() => {
    listAgents()
      .then((data) => {
        const map = {};
        for (const a of data ?? []) map[a.id] = a;
        setAgentsById(map);
      })
      .catch(() => {});
    listDrivers()
      .then((data) => {
        const map = {};
        for (const d of data ?? []) map[d.id] = d;
        setDriversById(map);
      })
      .catch(() => {});
  }, []);

  function fetch(currentOffset) {
    setLoading(true);
    const params = { limit: PAGE_SIZE, offset: currentOffset };
    if (filters.location_type) params.location_type = filters.location_type;
    if (filters.product_sku) params.product_sku = filters.product_sku;

    listStockBalances(params)
      .then((data) => {
        setRows(data.results ?? data);
        setCount(data.count ?? (data.results ?? data).length);
        setLastRefreshedAt(new Date());
      })
      .catch(() => setError("Failed to load stock balances."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetch(offset); }, [offset]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => fetch(offset), 15000);
    return () => window.clearInterval(id);
  }, [autoRefresh, offset, filters.location_type, filters.product_sku]);

  function applyFilters(e) {
    e.preventDefault();
    setOffset(0);
    fetch(0);
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>Stock Balances</h4>

      <form onSubmit={applyFilters} className="row g-2 mb-3 align-items-end">
        <div className="col-auto">
          <label className="form-label small mb-1">Location Type</label>
          <select className="form-select form-select-sm" value={filters.location_type}
            onChange={(e) => setFilters({ ...filters, location_type: e.target.value })}>
            <option value="">All</option>
            <option value="PLANT">Plant</option>
            <option value="DRIVER_TRUCK">Driver</option>
            <option value="AGENT_STORE">Agent</option>
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">Product SKU</label>
          <input type="text" className="form-control form-control-sm" placeholder="e.g. 6KG"
            value={filters.product_sku}
            onChange={(e) => setFilters({ ...filters, product_sku: e.target.value })} />
        </div>
        <div className="col-auto">
          <div className="form-check form-switch" style={{ userSelect: "none" }}>
            <input
              className="form-check-input"
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            <label className="form-check-label small">Auto-refresh (15s)</label>
          </div>
          {lastRefreshedAt && (
            <div className="small text-muted">
              Updated {lastRefreshedAt.toLocaleTimeString()}
            </div>
          )}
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
                  <th className="small text-uppercase text-muted">Location Type</th>
                  <th className="small text-uppercase text-muted">Owner</th>
                  <th className="small text-uppercase text-muted">Product SKU</th>
                  <th className="small text-uppercase text-muted">On Hand</th>
                  <th className="small text-uppercase text-muted">Reserved</th>
                  <th className="small text-uppercase text-muted">Available</th>
                  <th className="small text-uppercase text-muted">Updated</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan="7" className="text-center text-muted py-4">No stock balances found.</td></tr>
                ) : rows.map((r, i) => (
                  <tr key={r.id ?? i}>
                    <td className="small">{r.location_type}</td>
                    <td className="small">
                      {r.location_type === "AGENT_STORE" && r.agent_id ? (
                        <>
                          <div className="fw-semibold">{agentsById[r.agent_id]?.full_name ?? `Agent #${r.agent_id}`}</div>
                          <div className="text-muted">
                            {agentsById[r.agent_id]?.shop_account_number ? `${agentsById[r.agent_id]?.shop_account_number} · ` : ""}
                            {agentsById[r.agent_id]?.phone ?? ""}
                          </div>
                        </>
                      ) : r.location_type === "DRIVER_TRUCK" && r.driver_id ? (
                        <>
                          <div className="fw-semibold">{driversById[r.driver_id]?.full_name ?? `Driver #${r.driver_id}`}</div>
                          <div className="text-muted">
                            {driversById[r.driver_id]?.vehicle_number_plate ? `${driversById[r.driver_id]?.vehicle_number_plate} · ` : ""}
                            {driversById[r.driver_id]?.phone ?? ""}
                          </div>
                        </>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="small">{r.product_sku}</td>
                    <td className="small">{r.on_hand}</td>
                    <td className="small">{r.reserved}</td>
                    <td className="small fw-semibold">{(r.on_hand ?? 0) - (r.reserved ?? 0)}</td>
                    <td className="small">{r.updated_at ? new Date(r.updated_at).toLocaleString() : "—"}</td>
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
