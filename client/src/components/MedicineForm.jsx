import { useState } from "react";
import { Link } from "react-router-dom";
import InputField from "./InputField.jsx";
import { isValidDateString, isValidTimeString } from "../utils/reminder.js";
import { PillIcon, DropIcon, CalendarIcon, ClockIcon, AlertIcon } from "./Icons.jsx";

// One form used by both the Add and Edit pages.
// initialValues: starting values of the form
// onSubmit: function from the page that saves the data
function MedicineForm({ initialValues, onSubmit, buttonText }) {
  const [formData, setFormData] = useState({
    name: initialValues.name || "",
    dosage: initialValues.dosage || "",
    date: initialValues.date || "",
    time: initialValues.time || "",
    notes: initialValues.notes || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading
    setError("");

    const cleaned = {
      name: formData.name.trim(),
      dosage: formData.dosage.trim(),
      date: formData.date.trim(),
      time: formData.time.trim(),
      notes: formData.notes.trim(),
    };

    if (!cleaned.name || !cleaned.dosage || !cleaned.date || !cleaned.time) {
      setError("Medicine name, dosage, date and time are required");
      return;
    }

    if (cleaned.name.length > 100) {
      setError("Medicine name cannot be more than 100 characters");
      return;
    }

    if (cleaned.dosage.length > 50) {
      setError("Dosage cannot be more than 50 characters");
      return;
    }

    if (!isValidDateString(cleaned.date)) {
      setError("Please choose a valid date");
      return;
    }

    if (!isValidTimeString(cleaned.time)) {
      setError("Please choose a valid time");
      return;
    }

    if (cleaned.notes.length > 300) {
      setError("Notes cannot be more than 300 characters");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(cleaned);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="glass form-card" onSubmit={handleSubmit} noValidate>
      {error && (
        <p className="alert alert-error" role="alert">
          <AlertIcon size={18} /> {error}
        </p>
      )}

      <InputField
        name="name"
        label="Medicine Name *"
        icon={<PillIcon size={18} />}
        value={formData.name}
        onChange={handleChange}
        placeholder="e.g. Sample Vitamin C"
        maxLength={100}
      />

      <InputField
        name="dosage"
        label="Dosage *"
        icon={<DropIcon size={18} />}
        value={formData.dosage}
        onChange={handleChange}
        placeholder="e.g. 1 tablet or 5 ml"
        maxLength={50}
      />

      <div className="field-row">
        <InputField
          name="date"
          label="Date *"
          type="date"
          icon={<CalendarIcon size={18} />}
          value={formData.date}
          onChange={handleChange}
        />
        <InputField
          name="time"
          label="Time *"
          type="time"
          icon={<ClockIcon size={18} />}
          value={formData.time}
          onChange={handleChange}
        />
      </div>

      <div className="field">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea
          id="notes"
          name="notes"
          rows="3"
          maxLength={300}
          value={formData.notes}
          onChange={handleChange}
          placeholder="e.g. Take after food"
        />
        <small className="hint hint-right">{formData.notes.length}/300</small>
      </div>

      <div className="form-buttons">
        <Link className="btn btn-outline" to="/dashboard">
          Cancel
        </Link>
        <button className="btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : buttonText}
        </button>
      </div>
    </form>
  );
}

export default MedicineForm;
