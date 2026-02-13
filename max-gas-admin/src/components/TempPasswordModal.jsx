import { useState } from "react";

export default function TempPasswordModal({ password, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!password) return null;

  function handleCopy() {
    navigator.clipboard.writeText(password).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content" style={{ borderRadius: "16px" }}>
          <div
            className="modal-header text-white"
            style={{ backgroundColor: "#3166eb", borderRadius: "16px 16px 0 0" }}
          >
            <h5 className="modal-title fw-bold">Temporary Password</h5>
          </div>
          <div className="modal-body text-center py-4">
            <p className="text-muted small mb-2">
              Share this password with the user. They must change it on first login.
            </p>
            <div
              className="d-inline-block px-4 py-2 rounded mb-3"
              style={{ backgroundColor: "#f0f4ff", fontSize: "1.25rem", fontFamily: "monospace" }}
            >
              {password}
            </div>
            <div>
              <button
                className="btn btn-sm fw-semibold text-white"
                style={{ backgroundColor: "#fd7e14", border: "none", borderRadius: "8px" }}
                onClick={handleCopy}
              >
                {copied ? "Copied!" : "Copy to Clipboard"}
              </button>
            </div>
          </div>
          <div className="modal-footer justify-content-center border-0">
            <button className="btn btn-secondary btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
