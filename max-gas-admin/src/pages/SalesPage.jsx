import { useState, useEffect } from "react";
import { listSales } from "../services/adminService";

const PAGE_SIZE = 20;

const STATUS_BADGE = {
  PAID: "bg-success",
  PENDING: "bg-warning text-dark",
  FAILED: "bg-danger",
};

const RELEASE_BADGE = {
  RELEASED: "bg-success",
  PENDING: "bg-warning text-dark",
};

export default function SalesPage() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    start: "",
    end: "",
    payment_status: "",
    release_status: "",
  });

  function fetch(currentOffset) {
    setLoading(true);
    const params = { limit: PAGE_SIZE, offset: currentOffset };
    if (filters.start) params.start = filters.start;
    if (filters.end) params.end = filters.end;
    if (filters.payment_status) params.payment_status = filters.payment_status;
    if (filters.release_status) params.release_status = filters.release_status;

    listSales(params)
      .then((data) => {
        setRows(data.results ?? data);
        setCount(data.count ?? (data.results ?? data).length);
      })
      .catch(() => setError("Failed to load sales."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetch(offset);
  }, [offset]);

  function applyFilters(e) {
    e.preventDefault();
    setOffset(0);
    fetch(0);
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>Sales</h4>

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
          <label className="form-label small mb-1">Payment Status</label>
          <select className="form-select form-select-sm" value={filters.payment_status}
            onChange={(e) => setFilters({ ...filters, payment_status: e.target.value })}>
            <option value="">All</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">Release Status</label>
          <select className="form-select form-select-sm" value={filters.release_status}
            onChange={(e) => setFilters({ ...filters, release_status: e.target.value })}>
            <option value="">All</option>
            <option value="RELEASED">Released</option>
            <option value="PENDING">Pending</option>
          </select>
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
                  <th className="small text-uppercase text-muted">Agent</th>
                  <th className="small text-uppercase text-muted">Customer Phone</th>
                  <th className="small text-uppercase text-muted">Product SKU</th>
                  <th className="small text-uppercase text-muted">Qty</th>
                  <th className="small text-uppercase text-muted">Total (KES)</th>
                  <th className="small text-uppercase text-muted">Payment</th>
                  <th className="small text-uppercase text-muted">Release</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan="8" className="text-center text-muted py-4">No sales found.</td></tr>
                ) : rows.map((s) => (
                  <tr key={s.id}>
                    <td className="small">{new Date(s.created_at ?? s.date).toLocaleDateString()}</td>
                    <td className="small">{s.agent_name ?? s.agent_phone ?? s.agent}</td>
                    <td className="small">{s.customer_phone}</td>
                    <td className="small">{s.product_sku}</td>
                    <td className="small">{s.qty ?? s.quantity}</td>
                    <td className="small">{Number(s.total_amount_kes ?? s.total_amount ?? s.total ?? 0).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[s.payment_status] ?? "bg-secondary"}`}>
                        {s.payment_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${RELEASE_BADGE[s.release_status] ?? "bg-secondary"}`}>
                        {s.release_status}
                      </span>
                    </td>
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
