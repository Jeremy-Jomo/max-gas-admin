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
        style={{ maxWidth: "420px", borderRadius: "20px" }}
      >
        {/* Card Header */}
        <div
          className="card-header text-white text-center py-3"
          style={{ backgroundColor: "#3166eb", borderRadius: "20px 20px 0 0" }}
        >
          <h2 className="mb-0 fw-bold fs-4">Create Account</h2>
          <p className="mb-0 mt-1 opacity-75 small">
            Fill in the details to register
          </p>
        </div>

        {/* Card Body */}
        <div className="card-body px-4 py-3 bg-white">
          <Formik
            initialValues={{
              first_name: "",
              last_name: "",
              password: "",
              confirm_password: "",
              id_number: "",
              phone: "",
              email: "",
              region: "",
              location_name: "",
              role: "AGENT",
              shop_account_number: "",
              shop_location: "",
              vehicle_number_plate: "",
            }}
            validationSchema={Yup.object({
              first_name: Yup.string().required("First name is required"),
              last_name: Yup.string().required("Last name is required"),
              password: Yup.string()
                .min(6, "Password must be at least 6 characters")
                .required("Password is required"),
              confirm_password: Yup.string()
                .oneOf([Yup.ref("password")], "Passwords must match")
                .required("Confirm password is required"),
              id_number: Yup.string().required("ID number is required"),
              phone: Yup.string()
                .required("Phone number is required")
                .matches(
                  /^\+?\d{9,15}$/,
                  "Phone must be 9–15 digits, optionally starting with +",
                ),
              email: Yup.string()
                .email("Invalid email format")
                .required("Email is required"),
              region: Yup.string(),
              location_name: Yup.string(),
              shop_account_number: Yup.string().when("role", {
                is: "AGENT",
                then: (schema) =>
                  schema.required("Shop account number is required"),
              }),
              shop_location: Yup.string().when("role", {
                is: "AGENT",
                then: (schema) => schema.required("Shop location is required"),
              }),
              vehicle_number_plate: Yup.string().when("role", {
                is: "DRIVER",
                then: (schema) =>
                  schema.required("Vehicle number plate is required"),
              }),
            })}
            onSubmit={(values, { resetForm }) => {
              console.log("Form Data:", values);
              // TODO: Add API call here
              resetForm();
              setSelectedRole("AGENT");
              alert("Registration Successful");
            }}
            enableReinitialize={true}
          >
            {({ setFieldValue }) => (
              <Form noValidate>
                {/* first_name & last_name */}
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                      First Name
                    </label>
                    <Field
                      type="text"
                      name="first_name"
                      className="form-control form-control-sm"
                      placeholder="John"
                      style={{ borderRadius: "8px" }}
                    />
                    <ErrorMessage
                      name="first_name"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                      Last Name
                    </label>
                    <Field
                      type="text"
                      name="last_name"
                      className="form-control form-control-sm"
                      placeholder="Doe"
                      style={{ borderRadius: "8px" }}
                    />
                    <ErrorMessage
                      name="last_name"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="mb-2">
                  <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                    Password
                  </label>
                  <Field
                    type="password"
                    name="password"
                    className="form-control form-control-sm"
                    placeholder="Min. 6 characters"
                    style={{ borderRadius: "8px" }}
                  />
                  <ErrorMessage
                    name="password"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>

                {/* Confirm Password */}
                <div className="mb-2">
                  <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                    Confirm Password
                  </label>
                  <Field
                    type="password"
                    name="confirm_password"
                    className="form-control form-control-sm"
                    placeholder="Re-enter password"
                    style={{ borderRadius: "8px" }}
                  />
                  <ErrorMessage
                    name="confirm_password"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>

                {/* ID Number & Phone */}
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                      ID Number
                    </label>
                    <Field
                      type="text"
                      name="id_number"
                      className="form-control form-control-sm"
                      placeholder="National ID"
                      style={{ borderRadius: "8px" }}
                    />
                    <ErrorMessage
                      name="id_number"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                      Phone
                    </label>
                    <Field
                      type="text"
                      name="phone"
                      className="form-control form-control-sm"
                      placeholder="+2547XXXXXXXX"
                      style={{ borderRadius: "8px" }}
                    />
                    <ErrorMessage
                      name="phone"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="col-6 mb-2">
                  <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                    Email
                  </label>
                  <Field
                    type="email"
                    name="email"
                    className="form-control form-control-sm"
                    placeholder="user@example.com"
                    style={{ borderRadius: "8px" }}
                  />
                  <ErrorMessage
                    name="email"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>

                {/* Region & Location Name */}
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                      Region
                    </label>
                    <Field
                      type="text"
                      name="region"
                      className="form-control form-control-sm"
                      placeholder="e.g. Nairobi"
                      style={{ borderRadius: "8px" }}
                    />
                    <ErrorMessage
                      name="region"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                      Location Name
                    </label>
                    <Field
                      type="text"
                      name="location_name"
                      className="form-control form-control-sm"
                      placeholder="e.g. Westlands"
                      style={{ borderRadius: "8px" }}
                    />
                    <ErrorMessage
                      name="location_name"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>

                {/* Role */}
                <div className="mb-2">
                  <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                    Role
                  </label>
                  <Field
                    as="select"
                    name="role"
                    className="form-select form-select-sm"
                    value={selectedRole}
                    onChange={(e) => {
                      setSelectedRole(e.target.value);
                      setFieldValue("role", e.target.value);
                    }}
                    style={{ borderRadius: "8px" }}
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
                    className="mb-2 p-2"
                    style={{
                      backgroundColor: "#eef3ff",
                      border: "1px solid #3166eb",
                      borderRadius: "10px",
                    }}
                  >
                    <p
                      className="fw-semibold small text-uppercase mb-2"
                      style={{ color: "#3166eb" }}
                    >
                      Agent Details
                    </p>
                    <div className="mb-2">
                      <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                        Shop Account Number
                      </label>
                      <Field
                        type="text"
                        name="shop_account_number"
                        className="form-control form-control-sm"
                        placeholder="e.g. ACC-00123"
                        style={{ borderRadius: "8px" }}
                      />
                      <ErrorMessage
                        name="shop_account_number"
                        component="div"
                        className="text-danger small mt-1"
                      />
                    </div>
                    <div className="mb-0">
                      <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                        Shop Location
                      </label>
                      <Field
                        type="text"
                        name="shop_location"
                        className="form-control form-control-sm"
                        placeholder="e.g. Westlands, Nairobi"
                        style={{ borderRadius: "8px" }}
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
                    className="mb-2 p-2"
                    style={{
                      backgroundColor: "#fff5e6",
                      border: "1px solid #fd7e14",
                      borderRadius: "10px",
                    }}
                  >
                    <p
                      className="fw-semibold small text-uppercase mb-2"
                      style={{ color: "#fd7e14" }}
                    >
                      Driver Details
                    </p>
                    <div className="mb-0">
                      <label className="form-label fw-semibold text-secondary small text-uppercase mb-1">
                        Vehicle Number Plate
                      </label>
                      <Field
                        type="text"
                        name="vehicle_number_plate"
                        className="form-control form-control-sm"
                        placeholder="e.g. KCA 123A"
                        style={{ borderColor: "#fd7e14", borderRadius: "8px" }}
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
                <div className="d-grid mt-3">
                  <button
                    type="submit"
                    className="btn fw-bold text-white"
                    style={{
                      backgroundColor: "#fd7e14",
                      border: "none",
                      borderRadius: "10px",
                      padding: "10px",
                      fontSize: "1rem",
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
          className="card-footer text-center py-2 small"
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
