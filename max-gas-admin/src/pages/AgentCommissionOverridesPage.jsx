import { useEffect, useState } from "react";
import {
  deleteAgentRuleOverride,
  getAgentRuleOverride,
  listAgents,
  upsertAgentRuleOverride,
} from "../services/adminService";

export default function AgentCommissionOverridesPage() {
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState("");
  const [override, setOverride] = useState({
    base_amount_kes: 1200,
    commission_kes: 0,
    points: 0,
    is_active: true,
  });
  const [hasOverride, setHasOverride] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    listAgents()
      .then(setAgents)
      .catch(() => setError("Failed to load agents."))
      .finally(() => setLoading(false));
  }, []);

  async function loadOverride(id) {
    if (!id) return;
    setError("");
    setSuccess("");
    try {
      const data = await getAgentRuleOverride(id);
      if (data.override) {
        setHasOverride(true);
        setOverride({
          base_amount_kes: data.override.base_amount_kes ?? 1200,
          commission_kes: data.override.commission_kes ?? 0,
          points: data.override.points ?? 0,
          is_active: data.override.is_active ?? true,
        });
      } else {
        setHasOverride(false);
        setOverride({ base_amount_kes: 1200, commission_kes: 0, points: 0, is_active: true });
      }
    } catch {
      setError("Failed to load agent override.");
    }
  }

  async function save(e) {
    e.preventDefault();
    if (!agentId) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const resp = await upsertAgentRuleOverride(agentId, {
        base_amount_kes: Number(override.base_amount_kes ?? 1),
        commission_kes: Number(override.commission_kes ?? 0),
        points: Number(override.points ?? 0),
        is_active: Boolean(override.is_active),
      });
      setHasOverride(Boolean(resp.override));
      setSuccess("Override saved.");
      await loadOverride(agentId);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to save override."
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!agentId) return;
    const ok = window.confirm("Remove override for this agent?");
    if (!ok) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await deleteAgentRuleOverride(agentId);
      setSuccess("Override removed.");
      setHasOverride(false);
      setOverride({ base_amount_kes: 1200, commission_kes: 0, points: 0, is_active: true });
    } catch {
      setError("Failed to remove override.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>
        Agent Commission & Points Overrides
      </h4>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card border-0 shadow-sm mb-3" style={{ borderRadius: "14px" }}>
        <div className="card-body p-4">
          <div className="row g-3 align-items-end">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Agent</label>
              <select
                className="form-select"
                value={agentId}
                onChange={(e) => {
                  setAgentId(e.target.value);
                  loadOverride(e.target.value);
                }}
              >
                <option value="">Select agent</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.full_name} — {a.phone} — {a.shop_account_number}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6 small text-muted">
              {agentId ? (
                <>
                  Status:{" "}
                  <span className={`fw-semibold ${hasOverride ? "text-success" : "text-secondary"}`}>
                    {hasOverride ? "Override active" : "No override (uses global rules)"}
                  </span>
                </>
              ) : (
                "Select an agent to view or set an override."
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
        <div className="card-body p-4">
          <form onSubmit={save}>
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Base amount (KES)</label>
                <input
                  type="number"
                  className="form-control"
                  min="1"
                  value={override.base_amount_kes}
                  onChange={(e) => setOverride({ ...override, base_amount_kes: e.target.value })}
                  disabled={!agentId}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Commission (KES)</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={override.commission_kes}
                  onChange={(e) => setOverride({ ...override, commission_kes: e.target.value })}
                  disabled={!agentId}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Points</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={override.points}
                  onChange={(e) => setOverride({ ...override, points: e.target.value })}
                  disabled={!agentId}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Active</label>
                <div className="form-check form-switch mt-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={Boolean(override.is_active)}
                    onChange={(e) => setOverride({ ...override, is_active: e.target.checked })}
                    disabled={!agentId}
                  />
                </div>
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn fw-bold text-white"
                style={{ backgroundColor: "#fd7e14", border: "none", borderRadius: "10px" }}
                disabled={!agentId || saving}
              >
                {saving ? "Saving..." : "Save Override"}
              </button>
              <button
                type="button"
                className="btn btn-outline-danger fw-bold"
                disabled={!agentId || !hasOverride || saving}
                onClick={remove}
              >
                Remove Override
              </button>
            </div>
          </form>
        </div>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
        </div>
      )}
    </div>
  );
}

