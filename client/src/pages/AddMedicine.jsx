import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import MedicineForm from "../components/MedicineForm.jsx";
import { PillIcon, ArrowLeftIcon } from "../components/Icons.jsx";
import { getDateString } from "../utils/reminder.js";

function AddMedicine() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const emptyForm = {
    name: "",
    dosage: "",
    date: getDateString(), // today
    time: "",
    notes: "",
  };

  async function saveMedicine(formData) {
    try {
      await apiRequest("/medicines", "POST", formData, token);
      navigate("/dashboard", { state: { message: "Medicine added successfully" } });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      throw err;
    }
  }

  return (
    <div className="form-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeftIcon size={18} /> Back to dashboard
      </Link>

      <div className="form-heading">
        <span className="heading-icon">
          <PillIcon size={26} />
        </span>
        <div>
          <h1>Add Medicine</h1>
          <p>Fill in the details to create a new reminder.</p>
        </div>
      </div>

      <MedicineForm initialValues={emptyForm} onSubmit={saveMedicine} buttonText="Save medicine" />
    </div>
  );
}

export default AddMedicine;
