import { useEffect, useState } from "react";
import {
  getLowStockAgents,
  getLowStockThresholds,
  updateLowStockThresholds,
} from "../services/adminService";

export default function LowStockPage() {
  const [thresholds, setThresholds] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [openAgentId, setOpenAgentId] = useState(null);

  async function refresh() {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const [tResp, aResp] = await Promise.all([
        getLowStockThresholds(),
        getLowStockAgents(),
      ]);
      setThresholds(tResp.thresholds ?? []);
      setAgents(aResp.agents ?? []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to load low stock data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function saveThresholds() {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const resp = await updateLowStockThresholds(
        thresholds.map((t) => ({
          product_sku: t.product_sku,
          threshold_qty: Number(t.threshold_qty ?? 0),
        }))
      );
      setThresholds(resp.thresholds ?? []);
      setSuccess("Thresholds saved.");
      await refresh();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to save thresholds."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
        <h4 className="fw-bold mb-0" style={{ color: "#3166eb" }}>
          Low Stock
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

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div className="fw-semibold">Thresholds (per product)</div>
                  <button
                    type="button"
                    className="btn btn-sm fw-bold text-white"
                    style={{ backgroundColor: "#fd7e14", border: "none", borderRadius: "10px" }}
                    onClick={saveThresholds}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead style={{ backgroundColor: "#fff4ea" }}>
                      <tr>
                        <th className="small text-uppercase text-muted">SKU</th>
                        <th className="small text-uppercase text-muted">Type</th>
                        <th className="small text-uppercase text-muted text-end">Threshold</th>
                      </tr>
                    </thead>
                    <tbody>
                      {thresholds.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="text-center text-muted py-4">
                            No products found.
                          </td>
                        </tr>
                      ) : (
                        thresholds.map((t) => (
                          <tr key={t.product_sku}>
                            <td className="small font-monospace">{t.product_sku}</td>
                            <td className="small">
                              {t.weight_kg}kg {String(t.sale_type).toLowerCase()}
                            </td>
                            <td style={{ width: 140 }}>
                              <input
                                type="number"
                                className="form-control form-control-sm text-end"
                                min="0"
                                value={t.threshold_qty ?? 0}
                                onChange={(e) =>
                                  setThresholds(
                                    thresholds.map((x) =>
                                      x.product_sku === t.product_sku
                                        ? { ...x, threshold_qty: Math.max(0, Number(e.target.value)) }
                                        : x
                                    )
                                  )
                                }
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
              <div className="card-body p-4">
                <div className="fw-semibold mb-3">Agents with low stock</div>
                {agents.length === 0 ? (
                  <div className="text-muted">No agents are below thresholds.</div>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {agents.map((a) => (
                      <div
                        key={a.agent_id}
                        className="border rounded-3 bg-white"
                        style={{ overflow: "hidden" }}
                      >
                        <button
                          type="button"
                          className="w-100 text-start border-0 bg-white p-3"
                          onClick={() => setOpenAgentId(openAgentId === a.agent_id ? null : a.agent_id)}
                        >
                          <div className="d-flex align-items-center justify-content-between gap-3">
                            <div>
                              <div className="fw-semibold">{a.agent_name || `Agent #${a.agent_id}`}</div>
                              <div className="small text-muted">
                                {a.shop_account_number ? `${a.shop_account_number} · ` : ""}
                                {a.agent_phone || "—"}
                              </div>
                            </div>
                            <span className="badge text-bg-warning">
                              {a.items?.length ?? 0} items
                            </span>
                          </div>
                        </button>

                        {openAgentId === a.agent_id && (
                          <div className="border-top p-3">
                            <div className="table-responsive">
                              <table className="table table-sm mb-0">
                                <thead style={{ backgroundColor: "#f0f4ff" }}>
                                  <tr>
                                    <th className="small text-uppercase text-muted">SKU</th>
                                    <th className="small text-uppercase text-muted">Type</th>
                                    <th className="small text-uppercase text-muted text-end">Available</th>
                                    <th className="small text-uppercase text-muted text-end">Threshold</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(a.items ?? []).map((i) => (
                                    <tr key={i.product_sku}>
                                      <td className="small font-monospace">{i.product_sku}</td>
                                      <td className="small">
                                        {i.weight_kg}kg {String(i.sale_type).toLowerCase()}
                                      </td>
                                      <td className="small text-end fw-semibold">{i.available}</td>
                                      <td className="small text-end">{i.threshold_qty}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

