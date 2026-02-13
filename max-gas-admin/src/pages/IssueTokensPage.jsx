import { useState, useEffect } from "react";
import { listDrivers, issueTokens } from "../services/adminService";

export default function IssueTokensPage() {
  const [drivers, setDrivers] = useState([]);
  const [driverId, setDriverId] = useState("");
  const [productSku, setProductSku] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    listDrivers()
      .then(setDrivers)
      .catch(() => setError("Failed to load drivers."));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const data = await issueTokens({
        driver_id: driverId,
        product_sku: productSku,
        quantity: Number(quantity),
      });
      setSuccess(`Successfully issued ${data.count ?? quantity} tokens.`);
      setDriverId("");
      setProductSku("");
      setQuantity(1);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        "Failed to issue tokens."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#fd7e14" }}>Issue Tokens</h4>

      <div className="card border-0 shadow-sm" style={{ maxWidth: 540, borderRadius: "14px" }}>
        <div className="card-body p-4">
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          {success && <div className="alert alert-success py-2 small">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Driver</label>
              <select className="form-select" value={driverId} required
                onChange={(e) => setDriverId(e.target.value)}>
                <option value="">Select a driver</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>{d.full_name} — {d.phone}</option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Product SKU</label>
              <input type="text" className="form-control" placeholder="e.g. 6KG" required
                value={productSku} onChange={(e) => setProductSku(e.target.value)} />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Quantity</label>
              <input type="number" className="form-control" min="1" max="500" required
                value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </div>

            <div className="d-grid mt-3">
              <button type="submit" disabled={submitting}
                className="btn fw-bold text-white"
                style={{ backgroundColor: "#fd7e14", border: "none", borderRadius: "10px", padding: "10px" }}>
                {submitting ? "Issuing..." : "Issue Tokens"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
