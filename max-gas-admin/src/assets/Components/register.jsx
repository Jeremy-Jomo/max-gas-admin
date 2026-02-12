import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

function Register() {
  const [selectedRole, setSelectedRole] = useState("AGENT");

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ backgroundColor: "#f0f4ff" }}
    >
      <div
        className="card shadow-lg border-0 w-100"
        style={{ maxWidth: "540px", borderRadius: "20px" }}
      >
        {/* Card Header */}
        <div
          className="card-header text-white text-center py-5"
          style={{ backgroundColor: "#3166eb", borderRadius: "20px 20px 0 0" }}
        >
          <h2 className="mb-0 fw-bold fs-2">Create Account</h2>
          <p className="mb-0 mt-2 opacity-75">
            Fill in the details to register
          </p>
        </div>

        {/* Card Body */}
        <div className="card-body px-5 py-4 bg-white">
          <Formik
            initialValues={{
              full_name: "",
              password: "",
              id_number: "",
              phone: "",
              region: "",
              location_name: "",
              role: "AGENT",
              // Agent fields
              shop_account_number: "",
              shop_location: "",
              // Driver fields
              vehicle_number_plate: "",
            }}
            validationSchema={Yup.object({
              full_name: Yup.string().required("Full name is required"),
              password: Yup.string()
                .min(6, "Password must be at least 6 characters")
                .required("Password is required"),
              // id_number is a CharField on the backend
              id_number: Yup.string().required("ID number is required"),
              // phone: optional + prefix, 9–15 digits
              phone: Yup.string()
                .required("Phone number is required")
                .matches(
                  /^\+?\d{9,15}$/,
                  "Phone must be 9–15 digits, optionally starting with +",
                ),
              region: Yup.string(),
              location_name: Yup.string(),
              // Agent-only
              shop_account_number: Yup.string().when("role", {
                is: "AGENT",
                then: (schema) =>
                  schema.required("Shop account number is required"),
              }),
              shop_location: Yup.string().when("role", {
                is: "AGENT",
                then: (schema) => schema.required("Shop location is required"),
              }),
              // Driver-only
              vehicle_number_plate: Yup.string().when("role", {
                is: "DRIVER",
                then: (schema) =>
                  schema.required("Vehicle number plate is required"),
              }),
            })}
            onSubmit={(values, { resetForm }) => {
              console.log("Form Data:", values);
              resetForm();
              setSelectedRole("AGENT");
              alert("Registration Successful");
            }}
          >
            {({ setFieldValue }) => (
              <Form noValidate>
                {/* Full Name */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary small text-uppercase">
                    Full Name
                  </label>
                  <Field
                    type="text"
                    name="full_name"
                    className="form-control form-control-lg"
                    placeholder="John Doe"
                    style={{ borderRadius: "12px" }}
                  />
                  <ErrorMessage
                    name="full_name"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>

                {/* Password */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary small text-uppercase">
                    Password
                  </label>
                  <Field
                    type="password"
                    name="password"
                    className="form-control form-control-lg"
                    placeholder="Min. 6 characters"
                    style={{ borderRadius: "12px" }}
                  />
                  <ErrorMessage
                    name="password"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>

                {/* ID Number & Phone side by side */}
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase">
                      ID Number
                    </label>
                    {/* CharField on backend — use type="text" */}
                    <Field
                      type="text"
                      name="id_number"
                      className="form-control form-control-lg"
                      placeholder="National ID"
                      style={{ borderRadius: "12px" }}
                    />
                    <ErrorMessage
                      name="id_number"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase">
                      Phone
                    </label>
                    {/* E.164-ish: +2547XXXXXXXX */}
                    <Field
                      type="text"
                      name="phone"
                      className="form-control form-control-lg"
                      placeholder="+2547XXXXXXXX"
                      style={{ borderRadius: "12px" }}
                    />
                    <ErrorMessage
                      name="phone"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>

                {/* Region & Location Name side by side */}
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase">
                      Region
                    </label>
                    <Field
                      type="text"
                      name="region"
                      className="form-control form-control-lg"
                      placeholder="e.g. Nairobi"
                      style={{ borderRadius: "12px" }}
                    />
                    <ErrorMessage
                      name="region"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase">
                      Location Name
                    </label>
                    <Field
                      type="text"
                      name="location_name"
                      className="form-control form-control-lg"
                      placeholder="e.g. Westlands"
                      style={{ borderRadius: "12px" }}
                    />
                    <ErrorMessage
                      name="location_name"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>

                {/* Role — uppercase values to match Django TextChoices */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary small text-uppercase">
                    Role
                  </label>
                  <Field
                    as="select"
                    name="role"
                    className="form-select form-select-lg"
                    value={selectedRole}
                    onChange={(e) => {
                      setSelectedRole(e.target.value);
                      setFieldValue("role", e.target.value);
                    }}
                    style={{ borderRadius: "12px" }}
                  >
                    <option value="AGENT">Agent</option>
                    <option value="DRIVER">Driver</option>
                    <option value="CUSTOMER">Customer</option>
                    <option value="ADMIN">Admin</option>
                  </Field>
                </div>

                {/* Agent-only fields */}
                {selectedRole === "AGENT" && (
                  <div
                    className="mb-3 p-3"
                    style={{
                      backgroundColor: "#eef3ff",
                      border: "1px solid #3166eb",
                      borderRadius: "14px",
                    }}
                  >
                    <p
                      className="fw-semibold small text-uppercase mb-3"
                      style={{ color: "#3166eb" }}
                    >
                      Agent Details
                    </p>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-secondary small text-uppercase">
                        Shop Account Number
                      </label>
                      <Field
                        type="text"
                        name="shop_account_number"
                        className="form-control form-control-lg"
                        placeholder="e.g. ACC-00123"
                        style={{ borderRadius: "12px" }}
                      />
                      <ErrorMessage
                        name="shop_account_number"
                        component="div"
                        className="text-danger small mt-1"
                      />
                    </div>
                    <div className="mb-0">
                      <label className="form-label fw-semibold text-secondary small text-uppercase">
                        Shop Location
                      </label>
                      <Field
                        type="text"
                        name="shop_location"
                        className="form-control form-control-lg"
                        placeholder="e.g. Westlands, Nairobi"
                        style={{ borderRadius: "12px" }}
                      />
                      <ErrorMessage
                        name="shop_location"
                        component="div"
                        className="text-danger small mt-1"
                      />
                    </div>
                  </div>
                )}

                {/* Driver-only fields */}
                {selectedRole === "DRIVER" && (
                  <div
                    className="mb-3 p-3"
                    style={{
                      backgroundColor: "#fff5e6",
                      border: "1px solid #fd7e14",
                      borderRadius: "14px",
                    }}
                  >
                    <p
                      className="fw-semibold small text-uppercase mb-3"
                      style={{ color: "#fd7e14" }}
                    >
                      Driver Details
                    </p>
                    <div className="mb-0">
                      <label className="form-label fw-semibold text-secondary small text-uppercase">
                        Vehicle Number Plate
                      </label>
                      <Field
                        type="text"
                        name="vehicle_number_plate"
                        className="form-control form-control-lg"
                        placeholder="e.g. KCA 123A"
                        style={{ borderColor: "#fd7e14", borderRadius: "12px" }}
                      />
                      <ErrorMessage
                        name="vehicle_number_plate"
                        component="div"
                        className="text-danger small mt-1"
                      />
                    </div>
                  </div>
                )}

                {/* Submit */}
                <div className="d-grid mt-4">
                  <button
                    type="submit"
                    className="btn btn-lg fw-bold text-white"
                    style={{
                      backgroundColor: "#fd7e14",
                      border: "none",
                      borderRadius: "12px",
                      padding: "14px",
                      fontSize: "1.1rem",
                    }}
                    onMouseOver={(e) =>
                      (e.target.style.backgroundColor = "#e06b00")
                    }
                    onMouseOut={(e) =>
                      (e.target.style.backgroundColor = "#fd7e14")
                    }
                  >
                    Register
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>

        {/* Card Footer */}
        <div
          className="card-footer text-center py-3"
          style={{
            backgroundColor: "#f8f9ff",
            borderTop: "1px solid #e0e7ff",
            borderRadius: "0 0 20px 20px",
          }}
        >
          Already have an account?{" "}
          <a href="/login" style={{ color: "#1a4fd6", fontWeight: "600" }}>
            Sign in
          </a>
        </div>
      </div>
    </div>
  );
}

export default Register;
