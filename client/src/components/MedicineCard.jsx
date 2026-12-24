import { Link } from "react-router-dom";
import { getReminderLabel, formatTime } from "../utils/reminder.js";
import { CheckIcon, ClockIcon, AlertIcon, EditIcon, TrashIcon } from "./Icons.jsx";

function StatusIcon({ label }) {
  if (label === "Taken") return <CheckIcon size={19} />;
  if (label === "Missed") return <AlertIcon size={19} />;
  return <ClockIcon size={19} />;
}

// One glass medicine row matching the MediTrack dashboard design
function MedicineCard({ medicine, now, onTaken, onDelete, busy = false }) {
  const label = getReminderLabel(medicine, now);
  const tone = label.toLowerCase().replace(" ", "-");
  const details = medicine.notes
    ? medicine.dosage + ", " + medicine.notes
    : medicine.dosage;

  return (
    <li className={"med-row glass tone-" + tone}>
      <b className="med-time">{formatTime(medicine.time)}</b>

      <div className="med-info">
        <h3>{medicine.name}</h3>
        <p>{details}</p>
      </div>

      <span className={"med-status status-" + tone}>
        <StatusIcon label={label} />
        {label === "Due Now" ? "Due now" : label}
      </span>

      <div className="med-actions">
        {medicine.status === "Pending" && (
          <button
            type="button"
            className="btn btn-small"
            onClick={() => onTaken(medicine._id)}
            disabled={busy}
          >
            {busy ? "Saving..." : "Take"}
          </button>
        )}

        <Link
          className="icon-btn"
          to={"/edit-medicine/" + medicine._id}
          aria-label={"Edit " + medicine.name}
          title="Edit"
        >
          <EditIcon size={19} />
        </Link>

        {onDelete && (
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(medicine)}
            aria-label={"Delete " + medicine.name}
            title="Delete"
          >
            <TrashIcon size={19} />
          </button>
        )}
      </div>
    </li>
  );
}

export default MedicineCard;
