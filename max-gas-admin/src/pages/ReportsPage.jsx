import { useEffect, useMemo, useState } from "react";
import { getReportsSummary } from "../services/adminService";

function isoDate(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function startOfYear(d) {
  return new Date(d.getFullYear(), 0, 1);
}

function StatCard({ label, value, color }) {
  return (
    <div className="col-sm-6 col-lg-4">
      <div className="card border-0 shadow-sm h-100" style={{ borderRadius: "14px" }}>
        <div className="card-body py-4 text-center">
          <div className="text-muted small text-uppercase mb-1">{label}</div>
          <div className="fw-bold" style={{ fontSize: "1.75rem", color }}>
            {value}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const today = useMemo(() => new Date(), []);
  const [filters, setFilters] = useState({
    start: isoDate(today),
    end: isoDate(today),
    scope: "RELEASED",
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchReport(nextFilters = filters) {
    setLoading(true);
    setError("");
    try {
      const params = { scope: nextFilters.scope };
      if (nextFilters.start) params.start = nextFilters.start;
      if (nextFilters.end) params.end = nextFilters.end;
      const resp = await getReportsSummary(params);
      setData(resp);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to load reports."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function apply(e) {
    e.preventDefault();
    fetchReport(filters);
  }

  function setPreset(preset) {
    const d = new Date();
    let next = { ...filters };
    if (preset === "today") {
      next = { ...next, start: isoDate(d), end: isoDate(d) };
    } else if (preset === "month") {
      next = { ...next, start: isoDate(startOfMonth(d)), end: isoDate(d) };
    } else if (preset === "year") {
      next = { ...next, start: isoDate(startOfYear(d)), end: isoDate(d) };
    }
    setFilters(next);
    fetchReport(next);
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>
        Reports
      </h4>

      <form onSubmit={apply} className="row g-2 mb-3 align-items-end">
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
          <label className="form-label small mb-1">Scope</label>
          <select
            className="form-select form-select-sm"
            value={filters.scope}
            onChange={(e) => setFilters({ ...filters, scope: e.target.value })}
          >
            <option value="RELEASED">Released (paid + QR released)</option>
            <option value="PAID">Paid (includes pending release)</option>
            <option value="ALL">All</option>
          </select>
        </div>
        <div className="col-auto">
          <button
            type="submit"
            className="btn btn-sm text-white"
            style={{ backgroundColor: "#3166eb" }}
          >
            Apply
          </button>
        </div>
        <div className="col-auto">
          <div className="btn-group btn-group-sm">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setPreset("today")}>
              Today
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setPreset("month")}>
              This Month
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setPreset("year")}>
              This Year
            </button>
          </div>
        </div>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <StatCard
              label="Revenue (KES)"
              value={Number(data?.totals?.revenue_kes ?? 0).toLocaleString()}
              color="#fd7e14"
            />
            <StatCard
              label="Cylinders Sold"
              value={Number(data?.totals?.cylinders_qty ?? 0).toLocaleString()}
              color="#3166eb"
            />
            <StatCard
              label="Sales Count"
              value={Number(data?.totals?.sales_count ?? 0).toLocaleString()}
              color="#198754"
            />
          </div>

          <div className="row g-3">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
                <div className="card-body p-4">
                  <div className="fw-semibold mb-3">Breakdown (by product)</div>
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead style={{ backgroundColor: "#f0f4ff" }}>
                        <tr>
                          <th className="small text-uppercase text-muted">SKU</th>
                          <th className="small text-uppercase text-muted">Type</th>
                          <th className="small text-uppercase text-muted text-end">Qty</th>
                          <th className="small text-uppercase text-muted text-end">Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data?.breakdown_by_product ?? []).length === 0 ? (
                          <tr>
                            <td colSpan="4" className="text-center text-muted py-4">
                              No data.
                            </td>
                          </tr>
                        ) : (
                          (data?.breakdown_by_product ?? []).map((r) => (
                            <tr key={r.product_sku}>
                              <td className="small font-monospace">{r.product_sku}</td>
                              <td className="small">
                                {r.weight_kg}kg {String(r.sale_type).toLowerCase()}
                              </td>
                              <td className="small text-end fw-semibold">{Number(r.cylinders_qty ?? 0).toLocaleString()}</td>
                              <td className="small text-end">{Number(r.revenue_kes ?? 0).toLocaleString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card border-0 shadow-sm mb-3" style={{ borderRadius: "14px" }}>
                <div className="card-body p-4">
                  <div className="fw-semibold mb-3">Top Agents</div>
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead style={{ backgroundColor: "#f0f4ff" }}>
                        <tr>
                          <th className="small text-uppercase text-muted">Agent</th>
                          <th className="small text-uppercase text-muted text-end">Qty</th>
                          <th className="small text-uppercase text-muted text-end">Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data?.top_agents ?? []).length === 0 ? (
                          <tr>
                            <td colSpan="3" className="text-center text-muted py-4">
                              No data.
                            </td>
                          </tr>
                        ) : (
                          (data?.top_agents ?? []).map((a) => (
                            <tr key={a.agent_id}>
                              <td className="small">
                                <div className="fw-semibold">{a.agent_name || "—"}</div>
                                <div className="text-muted">{a.agent_phone || "—"}</div>
                              </td>
                              <td className="small text-end fw-semibold">{Number(a.cylinders_qty ?? 0).toLocaleString()}</td>
                              <td className="small text-end">{Number(a.revenue_kes ?? 0).toLocaleString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
                <div className="card-body p-4">
                  <div className="fw-semibold mb-3">Top Drivers (by confirmed deliveries)</div>
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead style={{ backgroundColor: "#f0f4ff" }}>
                        <tr>
                          <th className="small text-uppercase text-muted">Driver</th>
                          <th className="small text-uppercase text-muted text-end">Deliveries</th>
                          <th className="small text-uppercase text-muted text-end">Cylinders</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data?.top_drivers ?? []).length === 0 ? (
                          <tr>
                            <td colSpan="3" className="text-center text-muted py-4">
                              No data.
                            </td>
                          </tr>
                        ) : (
                          (data?.top_drivers ?? []).map((d) => (
                            <tr key={d.driver_id}>
                              <td className="small">
                                <div className="fw-semibold">{d.driver_name || "—"}</div>
                                <div className="text-muted">
                                  {d.driver_phone || "—"}{d.vehicle_number_plate ? ` · ${d.vehicle_number_plate}` : ""}
                                </div>
                              </td>
                              <td className="small text-end">{Number(d.deliveries_count ?? 0).toLocaleString()}</td>
                              <td className="small text-end fw-semibold">{Number(d.cylinders_delivered_qty ?? 0).toLocaleString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

