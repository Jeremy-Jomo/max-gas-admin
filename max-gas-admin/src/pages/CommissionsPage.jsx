import { useEffect, useState } from "react";
import { listAgents, listCommissionLedger } from "../services/adminService";

const PAGE_SIZE = 20;

export default function CommissionsPage() {
  const [agents, setAgents] = useState([]);
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [totalKes, setTotalKes] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    start: "",
    end: "",
    agent_id: "",
    reference: "",
  });

  useEffect(() => {
    listAgents().then(setAgents).catch(() => {});
  }, []);

  function fetch(currentOffset) {
    setLoading(true);
    setError("");

    const params = { limit: PAGE_SIZE, offset: currentOffset };
    if (filters.start) params.start = filters.start;
    if (filters.end) params.end = filters.end;
    if (filters.agent_id) params.agent_id = filters.agent_id;
    if (filters.reference) params.reference = filters.reference;

    listCommissionLedger(params)
      .then((data) => {
        setRows(data.results ?? data);
        setCount(data.count ?? (data.results ?? data).length);
        setTotalKes(data.total_kes ?? 0);
      })
      .catch(() => setError("Failed to load commission ledger."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetch(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);

  function applyFilters(e) {
    e.preventDefault();
    setOffset(0);
    fetch(0);
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>
        Commissions
      </h4>

      <form onSubmit={applyFilters} className="row g-2 mb-3 align-items-end">
        <div className="col-auto">
          <label className="form-label small mb-1">Start Date</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={filters.start}
            onChange={(e) => setFilters({ ...filters, start: e.target.value })}
          />
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">End Date</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={filters.end}
            onChange={(e) => setFilters({ ...filters, end: e.target.value })}
          />
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">Agent</label>
          <select
            className="form-select form-select-sm"
            value={filters.agent_id}
            onChange={(e) => setFilters({ ...filters, agent_id: e.target.value })}
          >
            <option value="">All</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name} — {a.phone}
              </option>
            ))}
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">Reference contains</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="e.g. SALE:"
            value={filters.reference}
            onChange={(e) => setFilters({ ...filters, reference: e.target.value })}
          />
        </div>
        <div className="col-auto">
          <button type="submit" className="btn btn-sm text-white" style={{ backgroundColor: "#3166eb" }}>
            Filter
          </button>
        </div>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
        </div>
      ) : (
        <>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
                <div className="card-body py-3 text-center">
                  <div className="text-muted small text-uppercase">Total commissions (KES)</div>
                  <div className="fw-bold" style={{ fontSize: "1.5rem", color: "#fd7e14" }}>
                    {Number(totalKes ?? 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ backgroundColor: "#f0f4ff" }}>
                  <tr>
                    <th className="small text-uppercase text-muted">Date</th>
                    <th className="small text-uppercase text-muted">Agent</th>
                    <th className="small text-uppercase text-muted text-end">KES</th>
                    <th className="small text-uppercase text-muted">Reason</th>
                    <th className="small text-uppercase text-muted">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No commission entries found.
                      </td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.id}>
                        <td className="small">{r.created_at ? new Date(r.created_at).toLocaleDateString() : "—"}</td>
                        <td className="small">
                          <div className="fw-semibold">{r.agent_name || "—"}</div>
                          <div className="text-muted">{r.agent_phone || "—"}</div>
                        </td>
                        <td className="small text-end fw-semibold">{Number(r.delta_kes ?? 0).toLocaleString()}</td>
                        <td className="small">{r.reason || "—"}</td>
                        <td className="small">{r.reference || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="d-flex justify-content-between align-items-center p-3">
              <small className="text-muted">{count} total</small>
              <div className="btn-group btn-group-sm">
                <button
                  className="btn btn-outline-secondary"
                  disabled={offset === 0}
                  onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                >
                  Prev
                </button>
                <button
                  className="btn btn-outline-secondary"
                  disabled={offset + PAGE_SIZE >= count}
                  onClick={() => setOffset(offset + PAGE_SIZE)}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

