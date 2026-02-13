import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";

const schema = Yup.object({
  phone: Yup.string()
    .required("Phone number is required")
    .matches(/^\+?\d{9,15}$/, "Enter a valid phone number"),
  password: Yup.string().required("Password is required"),
});

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function handleSubmit(values, { setSubmitting }) {
    setError("");
    try {
      const profile = await login(values.phone, values.password);
      if (profile.role !== "ADMIN") {
        setError("Access denied. Admin account required.");
        return;
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Login failed. Check your credentials.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ backgroundColor: "#f0f4ff" }}
    >
      <div
        className="card shadow-lg border-0 w-100"
        style={{ maxWidth: "420px", borderRadius: "20px" }}
      >
        <div
          className="card-header text-white text-center py-3"
          style={{ backgroundColor: "#3166eb", borderRadius: "20px 20px 0 0" }}
        >
          <h2 className="mb-0 fw-bold fs-4">Max Gas Admin</h2>
          <p className="mb-0 mt-1 opacity-75 small">Sign in to your account</p>
        </div>

        <div className="card-body px-4 py-4 bg-white">
          {error && (
            <div className="alert alert-danger py-2 small">{error}</div>
          )}

          <Formik
            initialValues={{ phone: "", password: "" }}
            validationSchema={schema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form noValidate>
                <FormField
                  name="phone"
                  label="Phone Number"
                  placeholder="+2547XXXXXXXX"
                />
                <FormField
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                />
                <div className="d-grid mt-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn fw-bold text-white"
                    style={{
                      backgroundColor: "#fd7e14",
                      border: "none",
                      borderRadius: "10px",
                      padding: "10px",
                      fontSize: "1rem",
                    }}
                  >
                    {isSubmitting ? "Signing in..." : "Sign In"}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
}
