import { useState, useEffect } from "react";
import { listStockLedger } from "../services/adminService";

const PAGE_SIZE = 20;

export default function StockLedgerPage() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({ start: "", end: "", reason: "", product_sku: "" });

  function fetch(currentOffset) {
    setLoading(true);
    const params = { limit: PAGE_SIZE, offset: currentOffset };
    if (filters.start) params.start = filters.start;
    if (filters.end) params.end = filters.end;
    if (filters.reason) params.reason = filters.reason;
    if (filters.product_sku) params.product_sku = filters.product_sku;

    listStockLedger(params)
      .then((data) => {
        setRows(data.results ?? data);
        setCount(data.count ?? (data.results ?? data).length);
      })
      .catch(() => setError("Failed to load stock ledger."))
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
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>Stock Ledger</h4>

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
          <label className="form-label small mb-1">Reason</label>
          <select className="form-select form-select-sm" value={filters.reason}
            onChange={(e) => setFilters({ ...filters, reason: e.target.value })}>
            <option value="">All</option>
            <option value="DELIVERY_IN">Delivery in</option>
            <option value="SALE_RESERVED">Sale reserved</option>
            <option value="SALE_RESERVATION_CANCELLED">Sale reservation cancelled</option>
            <option value="SALE_RELEASED">Sale released</option>
            <option value="EMPTY_RETURN">Empty return</option>
            <option value="ADJUSTMENT">Adjustment</option>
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
                  <th className="small text-uppercase text-muted">Date</th>
                  <th className="small text-uppercase text-muted">Location</th>
                  <th className="small text-uppercase text-muted">Product SKU</th>
                  <th className="small text-uppercase text-muted">Delta On Hand</th>
                  <th className="small text-uppercase text-muted">Delta Reserved</th>
                  <th className="small text-uppercase text-muted">Reason</th>
                  <th className="small text-uppercase text-muted">Reference</th>
                  <th className="small text-uppercase text-muted">Actor</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan="8" className="text-center text-muted py-4">No ledger entries found.</td></tr>
                ) : rows.map((r, i) => (
                  <tr key={r.id ?? i}>
                    <td className="small">{new Date(r.created_at ?? r.date).toLocaleDateString()}</td>
                    <td className="small">{r.location_type}</td>
                    <td className="small">{r.product_sku}</td>
                    <td className="small">{r.delta_on_hand >= 0 ? `+${r.delta_on_hand}` : r.delta_on_hand}</td>
                    <td className="small">{r.delta_reserved >= 0 ? `+${r.delta_reserved}` : r.delta_reserved}</td>
                    <td className="small">{r.reason}</td>
                    <td className="small">{r.reference ?? "—"}</td>
                    <td className="small">{r.actor ?? "—"}</td>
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
