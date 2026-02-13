import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { createDriver } from "../services/adminService";
import FormField from "../components/FormField";
import TempPasswordModal from "../components/TempPasswordModal";

const schema = Yup.object({
  full_name: Yup.string().required("Full name is required"),
  id_number: Yup.string().required("ID number is required"),
  phone: Yup.string()
    .required("Phone number is required")
    .matches(/^\+?\d{9,15}$/, "Enter a valid phone number"),
  vehicle_number_plate: Yup.string().required("Vehicle number plate is required"),
});

export default function CreateDriverPage() {
  const [tempPassword, setTempPassword] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(values, { setSubmitting, resetForm }) {
    setError("");
    try {
      const data = await createDriver(values);
      setTempPassword(data.temp_password);
      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Failed to create driver.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h4 className="fw-bold mb-4" style={{ color: "#fd7e14" }}>
        Create Driver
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
              vehicle_number_plate: "",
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
                <FormField
                  name="vehicle_number_plate"
                  label="Vehicle Number Plate"
                  placeholder="e.g. KCA 123A"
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
                    }}
                  >
                    {isSubmitting ? "Creating..." : "Create Driver"}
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
