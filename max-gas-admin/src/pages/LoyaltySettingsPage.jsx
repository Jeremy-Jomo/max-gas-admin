import { useState, useEffect } from "react";
import { getLoyaltySettings, updateLoyaltySettings } from "../services/adminService";

export default function LoyaltySettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getLoyaltySettings()
      .then(setSettings)
      .catch(() => setError("Failed to load loyalty settings."))
      .finally(() => setLoading(false));
  }, []);

  function updateField(field, value) {
    setSettings({ ...settings, [field]: value });
  }

  function updateRate(index, field, value) {
    const rates = [...(settings.rates ?? [])];
    rates[index] = { ...rates[index], [field]: value };
    setSettings({ ...settings, rates });
  }

  function updateLinearRule(field, value) {
    setSettings({
      ...settings,
      linear_rule: { ...(settings.linear_rule ?? {}), [field]: value },
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const payload = {
        point_value_kes:
          settings.point_value_kes === "" || settings.point_value_kes == null
            ? null
            : Number(settings.point_value_kes),
        linear_rule: settings.linear_rule
          ? {
              base_amount_kes: Number(settings.linear_rule.base_amount_kes ?? 1),
              commission_kes: Number(settings.linear_rule.commission_kes ?? 0),
              points: Number(settings.linear_rule.points ?? 0),
            }
          : null,
        rates: (settings.rates ?? []).map((r) => ({
          product_sku: r.product_sku,
          customer_points_award: Number(r.customer_points_award ?? 0),
          agent_commission_kes: Number(r.agent_commission_kes ?? 0),
          is_active: Boolean(r.is_active ?? true),
        })),
      };
      if (payload.point_value_kes == null) delete payload.point_value_kes;
      if (!payload.linear_rule) delete payload.linear_rule;

      const data = await updateLoyaltySettings(payload);
      setSettings(data);
      setSuccess("Settings saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: "#3166eb" }} role="status" />
      </div>
    );
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>Loyalty Settings</h4>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {settings && (
        <form onSubmit={handleSave}>
          {/* Point Value */}
          <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "14px" }}>
            <div className="card-body p-4">
              <h6 className="fw-semibold mb-3">Point Value</h6>
              <div className="row align-items-center">
                <div className="col-auto">
                  <label className="form-label small">1 Point = KES</label>
                  <input type="number" step="0.01" className="form-control" style={{ maxWidth: 160 }}
                    value={settings.point_value_kes ?? ""}
                    onChange={(e) => updateField("point_value_kes", e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* Per-Product Rates */}
          {settings.rates && settings.rates.length > 0 && (
            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "14px" }}>
              <div className="card-body p-4">
                <h6 className="fw-semibold mb-3">Per-Product Rates</h6>
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead style={{ backgroundColor: "#f0f4ff" }}>
                      <tr>
                        <th className="small text-uppercase text-muted">Product SKU</th>
                        <th className="small text-uppercase text-muted">Customer Points</th>
                        <th className="small text-uppercase text-muted">Agent Commission (KES)</th>
                        <th className="small text-uppercase text-muted">Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      {settings.rates.map((rate, i) => (
                        <tr key={i}>
                          <td className="small">{rate.product_sku}</td>
                          <td>
                            <input type="number" className="form-control form-control-sm" style={{ maxWidth: 100 }}
                              value={rate.customer_points_award ?? ""}
                              onChange={(e) => updateRate(i, "customer_points_award", Number(e.target.value))} />
                          </td>
                          <td>
                            <input type="number" step="0.01" className="form-control form-control-sm" style={{ maxWidth: 120 }}
                              value={rate.agent_commission_kes ?? ""}
                              onChange={(e) => updateRate(i, "agent_commission_kes", Number(e.target.value))} />
                          </td>
                          <td>
                            <div className="form-check form-switch">
                              <input className="form-check-input" type="checkbox" checked={rate.is_active ?? true}
                                onChange={(e) => updateRate(i, "is_active", e.target.checked)} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Linear Rule */}
          {settings.linear_rule && (
            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "14px" }}>
              <div className="card-body p-4">
                <h6 className="fw-semibold mb-3">Linear Rule</h6>
                <div className="row g-3">
                  <div className="col-auto">
                    <label className="form-label small">Base Amount (KES)</label>
                    <input type="number" step="0.01" className="form-control" style={{ maxWidth: 160 }}
                      value={settings.linear_rule.base_amount_kes ?? ""}
                      onChange={(e) => updateLinearRule("base_amount_kes", Number(e.target.value))} />
                  </div>
                  <div className="col-auto">
                    <label className="form-label small">Commission (KES)</label>
                    <input type="number" step="0.01" className="form-control" style={{ maxWidth: 160 }}
                      value={settings.linear_rule.commission_kes ?? ""}
                      onChange={(e) => updateLinearRule("commission_kes", Number(e.target.value))} />
                  </div>
                  <div className="col-auto">
                    <label className="form-label small">Points</label>
                    <input type="number" className="form-control" style={{ maxWidth: 120 }}
                      value={settings.linear_rule.points ?? ""}
                      onChange={(e) => updateLinearRule("points", Number(e.target.value))} />
                  </div>
                </div>
              </div>
            </div>
          )}

          <button type="submit" disabled={saving}
            className="btn fw-bold text-white px-4"
            style={{ backgroundColor: "#3166eb", border: "none", borderRadius: "10px", padding: "10px 24px" }}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>
      )}
    </div>
  );
}
