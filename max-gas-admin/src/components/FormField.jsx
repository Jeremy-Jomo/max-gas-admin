import { Field, ErrorMessage } from "formik";

export default function FormField({ name, label, type = "text", placeholder }) {
  return (
    <div className="mb-2">
      <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
        {label}
      </label>
      <Field
        type={type}
        name={name}
        className="form-control form-control-sm"
        placeholder={placeholder}
        style={{ borderRadius: "8px" }}
      />
      <ErrorMessage
        name={name}
        component="div"
        className="text-danger small mt-1"
      />
    </div>
  );
}
