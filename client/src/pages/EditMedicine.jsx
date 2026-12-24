import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import MedicineForm from "../components/MedicineForm.jsx";
import { EditIcon, ArrowLeftIcon, AlertIcon } from "../components/Icons.jsx";

function EditMedicine() {
  const { id } = useParams(); // the id from the URL /edit-medicine/:id
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [medicine, setMedicine] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMedicine() {
      try {
        const data = await apiRequest("/medicines/" + id, "GET", null, token);
        setMedicine(data.data);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }
        setError(err.message);
      }
    }
    loadMedicine();
  }, [id, token, logout, navigate]);

  async function updateMedicine(formData) {
    try {
      await apiRequest("/medicines/" + id, "PUT", formData, token);
      navigate("/dashboard", { state: { message: "Medicine updated successfully" } });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      throw err;
    }
  }

  const backLink = (
    <Link to="/dashboard" className="back-link">
      <ArrowLeftIcon size={18} /> Back to dashboard
    </Link>
  );

  if (error) {
    return (
      <div className="form-page">
        {backLink}
        <p className="alert alert-error">
          <AlertIcon size={18} /> {error}
        </p>
      </div>
    );
  }

  if (!medicine) {
    return (
      <div className="form-page">
        {backLink}
        <div className="loading">
          <span className="spinner"></span> Loading medicine...
        </div>
      </div>
    );
  }

  const startValues = {
    name: medicine.name,
    dosage: medicine.dosage,
    date: medicine.date,
    time: medicine.time,
    notes: medicine.notes || "",
  };

  return (
    <div className="form-page">
      {backLink}

      <div className="form-heading">
        <span className="heading-icon">
          <EditIcon size={26} />
        </span>
        <div>
          <h1>Edit Medicine</h1>
          <p>Change the details and save. Changing the date or time sets the status back to Pending.</p>
        </div>
      </div>

      <MedicineForm initialValues={startValues} onSubmit={updateMedicine} buttonText="Save changes" />
    </div>
  );
}

export default EditMedicine;
