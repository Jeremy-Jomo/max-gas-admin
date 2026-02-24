import { useEffect, useMemo, useState } from "react";
import QRCode from "react-qr-code";
import { issueDriverStock, listDrivers, listProducts } from "../services/adminService";

export default function IssueDriverStockPage() {
  const [drivers, setDrivers] = useState([]);
  const [products, setProducts] = useState([]);
  const [quantitiesBySku, setQuantitiesBySku] = useState({});

  const [driverId, setDriverId] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [empties6, setEmpties6] = useState(0);
  const [empties13, setEmpties13] = useState(0);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [issuedTokens, setIssuedTokens] = useState([]);
  const [issue, setIssue] = useState(null);

  useEffect(() => {
    listDrivers()
      .then(setDrivers)
      .catch(() => setError("Failed to load drivers."));

    listProducts()
      .then((data) => {
        setProducts(data ?? []);
        const initial = {};
        for (const p of data ?? []) initial[p.sku] = 0;
        setQuantitiesBySku(initial);
      })
      .catch(() => setError("Failed to load products."));
  }, []);

  const selectedDriver = useMemo(
    () => drivers.find((d) => String(d.id) === String(driverId)),
    [drivers, driverId]
  );

  useEffect(() => {
    if (!selectedDriver) return;
    setVehiclePlate(selectedDriver.vehicle_number_plate ?? "");
  }, [selectedDriver]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIssuedTokens([]);
    setIssue(null);

    if (!driverId) {
      setError("Please select a driver.");
      return;
    }

    const items = (products ?? [])
      .map((p) => ({
        product_sku: p.sku,
        quantity: Number(quantitiesBySku[p.sku] ?? 0),
      }))
      .filter((i) => i.quantity > 0);

    if (items.length === 0) {
      setError("Please enter at least one product quantity.");
      return;
    }

    setSubmitting(true);
    try {
      const resp = await issueDriverStock({
        driver_id: driverId,
        vehicle_number_plate: vehiclePlate,
        empties_6kg: Number(empties6 ?? 0),
        empties_13kg: Number(empties13 ?? 0),
        notes,
        items,
      });

      setIssue(resp.issue);
      setIssuedTokens(resp.tokens ?? []);
      setSuccess(`Issued ${resp.issued ?? (resp.tokens ?? []).length} tokens.`);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to issue driver stock."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const tokensBySku = issuedTokens.reduce((acc, t) => {
    const sku = t.product_sku ?? "UNKNOWN";
    if (!acc[sku]) acc[sku] = [];
    acc[sku].push(t);
    return acc;
  }, {});

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-4 no-print">
        <h4 className="fw-bold mb-0" style={{ color: "#fd7e14" }}>
          Issue Stock to Driver
        </h4>
        {issuedTokens.length > 0 && (
          <button
            type="button"
            className="btn btn-sm fw-bold text-white"
            style={{ backgroundColor: "#3166eb", border: "none", borderRadius: "10px" }}
            onClick={() => window.print()}
          >
            Print
          </button>
        )}
      </div>

      <div className="card border-0 shadow-sm no-print" style={{ borderRadius: "14px" }}>
        <div className="card-body p-4">
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          {success && <div className="alert alert-success py-2 small">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Driver</label>
                <select
                  className="form-select"
                  value={driverId}
                  required
                  onChange={(e) => setDriverId(e.target.value)}
                >
                  <option value="">Select a driver</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.full_name} — {d.phone}
                      {d.vehicle_number_plate ? ` — ${d.vehicle_number_plate}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Vehicle plate (confirm)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. KCA 123A"
                  required
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                />
                {issue && issue.plate_matches_profile === false && (
                  <div className="small text-danger mt-1">
                    Warning: entered plate does not match profile plate.
                  </div>
                )}
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Empties received (6kg)</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={empties6}
                  onChange={(e) => setEmpties6(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Empties received (13kg)</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={empties13}
                  onChange={(e) => setEmpties13(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Notes (optional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>

            <hr className="my-4" />

            <div className="mb-3">
              <label className="form-label small fw-semibold mb-2">Products</label>
              {products.length === 0 ? (
                <div className="text-muted small">No products found.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead style={{ backgroundColor: "#fff4ea" }}>
                      <tr>
                        <th className="small text-uppercase text-muted">SKU</th>
                        <th className="small text-uppercase text-muted">Product</th>
                        <th className="small text-uppercase text-muted">Type</th>
                        <th className="small text-uppercase text-muted text-end">Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.sku}>
                          <td className="small font-monospace">{p.sku}</td>
                          <td className="small">{p.name}</td>
                          <td className="small">
                            {p.weight_kg}kg {String(p.sale_type).toLowerCase()}
                          </td>
                          <td style={{ width: 120 }}>
                            <input
                              type="number"
                              className="form-control form-control-sm text-end"
                              min="0"
                              max="500"
                              value={quantitiesBySku[p.sku] ?? 0}
                              onChange={(e) =>
                                setQuantitiesBySku({
                                  ...quantitiesBySku,
                                  [p.sku]: Math.max(0, Number(e.target.value)),
                                })
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="d-grid mt-3">
              <button
                type="submit"
                disabled={submitting}
                className="btn fw-bold text-white"
                style={{ backgroundColor: "#fd7e14", border: "none", borderRadius: "10px", padding: "10px" }}
              >
                {submitting ? "Issuing..." : "Issue Stock & Generate QR Sheet"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {issuedTokens.length > 0 && (
        <div className="print-area mt-4">
          <div className="card border-0 shadow-sm" style={{ borderRadius: "14px" }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-start justify-content-between gap-3">
                <div>
                  <h5 className="fw-bold mb-1" style={{ color: "#3166eb" }}>
                    Driver Stock Issue (QR Sheet)
                  </h5>
                  <div className="small text-muted">
                    Driver: <span className="fw-semibold text-dark">{issue?.driver_name ?? selectedDriver?.full_name ?? "—"}</span>
                    {" · "}
                    Phone: <span className="fw-semibold text-dark">{issue?.driver_phone ?? selectedDriver?.phone ?? "—"}</span>
                    {" · "}
                    Plate: <span className="fw-semibold text-dark">{issue?.vehicle_number_plate_entered ?? vehiclePlate ?? "—"}</span>
                  </div>
                  <div className="small text-muted">
                    Empties received: 6kg <span className="fw-semibold text-dark">{issue?.empties_6kg ?? empties6 ?? 0}</span>
                    {" · "}
                    13kg <span className="fw-semibold text-dark">{issue?.empties_13kg ?? empties13 ?? 0}</span>
                  </div>
                </div>
                <div className="no-print">
                  <button
                    type="button"
                    className="btn btn-sm fw-bold text-white"
                    style={{ backgroundColor: "#3166eb", border: "none", borderRadius: "10px" }}
                    onClick={() => window.print()}
                  >
                    Print
                  </button>
                </div>
              </div>

              <hr />

              {Object.entries(tokensBySku).map(([sku, tokens]) => (
                <div key={sku} className="mb-4">
                  <div className="fw-semibold mb-2" style={{ color: "#fd7e14" }}>
                    {sku} ({tokens.length})
                  </div>
                  <div className="row g-3">
                    {tokens.map((t) => (
                      <div key={t.code} className="col-6 col-md-4 col-lg-3">
                        <div className="border rounded-3 p-3 bg-white" style={{ breakInside: "avoid" }}>
                          <div className="d-flex justify-content-center">
                            <div style={{ width: 128, height: 128 }}>
                              <QRCode value={String(t.code)} size={128} bgColor="#ffffff" fgColor="#000000" />
                            </div>
                          </div>
                          <div className="small mt-2 text-center font-monospace" title={String(t.code)}>
                            {String(t.code).slice(0, 8)}...
                          </div>
                          <div className="small text-muted text-center">{t.product_sku}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

