import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { createAgent } from "../services/adminService";
import FormField from "../components/FormField";
import TempPasswordModal from "../components/TempPasswordModal";

const schema = Yup.object({
  full_name: Yup.string().required("Full name is required"),
  id_number: Yup.string().required("ID number is required"),
  phone: Yup.string()
    .required("Phone number is required")
    .matches(/^\+?\d{9,15}$/, "Enter a valid phone number"),
  location_name: Yup.string().required("Location name is required"),
  region: Yup.string().required("Region is required"),
  shop_account_number: Yup.string().required("Shop account number is required"),
  shop_location: Yup.string().required("Shop location is required"),
});

export default function CreateAgentPage() {
  const [tempPassword, setTempPassword] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(values, { setSubmitting, resetForm }) {
    setError("");
    try {
      const data = await createAgent(values);
      setTempPassword(data.temp_password);
      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to create agent.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#3166eb" }}>
        Create Agent
      </h4>

      <div
        className="card border-0 shadow-sm"
        style={{ maxWidth: 540, borderRadius: "14px" }}
      >
        <div className="card-body p-4">
          {error && (
            <div className="alert alert-danger py-2 small">{error}</div>
          )}

          <Formik
            initialValues={{
              full_name: "",
              id_number: "",
              phone: "",
              location_name: "",
              region: "",
              shop_account_number: "",
              shop_location: "",
            }}
            validationSchema={schema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form noValidate>
                <FormField name="full_name" label="Full Name" placeholder="John Doe" />
                <div className="row g-2">
                  <div className="col-6">
                    <FormField name="id_number" label="ID Number" placeholder="National ID" />
                  </div>
                  <div className="col-6">
                    <FormField name="phone" label="Phone" placeholder="+2547XXXXXXXX" />
                  </div>
                </div>
                <div className="row g-2">
                  <div className="col-6">
                    <FormField name="region" label="Region" placeholder="e.g. Nairobi" />
                  </div>
                  <div className="col-6">
                    <FormField name="location_name" label="Location Name" placeholder="e.g. Westlands" />
                  </div>
                </div>
                <FormField name="shop_account_number" label="Shop Account Number" placeholder="e.g. ACC-00123" />
                <FormField name="shop_location" label="Shop Location" placeholder="e.g. Westlands, Nairobi" />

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
                    }}
                  >
                    {isSubmitting ? "Creating..." : "Create Agent"}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>

      <TempPasswordModal
        password={tempPassword}
        onClose={() => setTempPassword(null)}
      />
    </div>
  );
}
