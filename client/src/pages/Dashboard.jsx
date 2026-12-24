import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import MedicineCard from "../components/MedicineCard.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import Toast from "../components/Toast.jsx";
import {
  PlusIcon,
  PillIcon,
  ClockIcon,
  AlertIcon,
  CheckIcon,
  EditIcon,
  TrashIcon,
} from "../components/Icons.jsx";
import {
  getDateString,
  getReminderLabel,
  formatTime,
  formatLongDate,
  getGreeting,
  getWeekDays,
} from "../utils/reminder.js";

function formatCurrentClock(date) {
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).toUpperCase();
}

function Dashboard() {
  const { token, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [takingId, setTakingId] = useState(null);

  // "now" is stored in state and refreshed every minute (plus tab focus)
  const [now, setNow] = useState(new Date());

  // The day chosen in the week strip (starts with today)
  const [selectedDate, setSelectedDate] = useState(getDateString());

  // The medicine waiting for delete confirmation
  const [medicineToDelete, setMedicineToDelete] = useState(null);

  // Toast message at the bottom
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  // Show one-time messages or scroll instructions sent via navigate()
  useEffect(() => {
    if (location.state && location.state.message) {
      setToast({ text: location.state.message, type: "success" });
      navigate("/dashboard", { replace: true, state: null });
    } else if (location.state && location.state.scrollTo) {
      const targetId = location.state.scrollTo;
      navigate("/dashboard", { replace: true, state: null });
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }, [location.state, navigate]);

  // Load the logged-in user's medicines
  useEffect(() => {
    let cancelled = false;

    async function loadMedicines() {
      try {
        const data = await apiRequest("/medicines", "GET", null, token);
        if (!cancelled) {
          setMedicines(data.data);
        }
      } catch (err) {
        if (!cancelled) {
          if (err.status === 401) {
            logout();
            navigate("/login", { replace: true });
            return;
          }
          setError(err.message);
        }
      }
      if (!cancelled) {
        setLoading(false);
      }
    }
    loadMedicines();

    return () => {
      cancelled = true;
    };
  }, [token, logout, navigate]);

  // Refresh reminder labels every minute and when returning to the tab
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 60000);

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        setNow(new Date());
      }
    }
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  async function handleTaken(id) {
    setError("");
    setTakingId(id);
    try {
      const data = await apiRequest("/medicines/" + id + "/taken", "PATCH", null, token);
      setMedicines((prev) => prev.map((item) => (item._id === id ? data.data : item)));
      setToast({ text: "Marked as taken", type: "success" });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message);
    } finally {
      setTakingId(null);
    }
  }

  async function confirmDelete() {
    if (!medicineToDelete) return;
    const id = medicineToDelete._id;
    setMedicineToDelete(null);
    setError("");
    try {
      await apiRequest("/medicines/" + id, "DELETE", null, token);
      setMedicines((prev) => prev.filter((item) => item._id !== id));
      setToast({ text: "Medicine deleted", type: "success" });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message);
    }
  }

  const today = getDateString(now);
  const isToday = selectedDate === today;
  const weekDays = getWeekDays(now);

  function medicinesOfDay(dateString) {
    return medicines
      .filter((item) => item.date === dateString)
      .sort((a, b) => a.time.localeCompare(b.time));
  }

  const todaysMedicines = medicinesOfDay(today);
  const dayMedicines = medicinesOfDay(selectedDate);

  function countLabel(list, label) {
    return list.filter((item) => getReminderLabel(item, now) === label).length;
  }

  // Spotlight card prefers a "Due Now" medicine, otherwise the next "Upcoming" dose today
  const dueNowMedicine = todaysMedicines.find(
    (item) => getReminderLabel(item, now) === "Due Now"
  );
  const upcomingMedicine = todaysMedicines.find(
    (item) => getReminderLabel(item, now) === "Upcoming"
  );
  const spotlightMedicine = dueNowMedicine || upcomingMedicine || null;

  // Today's completion progress ring (shown when no single dose is highlighted)
  const todayTotal = todaysMedicines.length;
  const todayTaken = countLabel(todaysMedicines, "Taken");
  const percent = todayTotal === 0 ? 0 : Math.round((todayTaken / todayTotal) * 100);
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const ringOffset = circumference * (1 - percent / 100);

  const firstName =
    user && user.name
      ? user.name.trim().toLowerCase() === "demo user"
        ? "User"
        : user.name.split(" ")[0]
      : "User";

  if (loading) {
    return (
      <div className="dashboard" aria-busy="true">
        <div className="skeleton skeleton-hero"></div>
        <div className="skeleton skeleton-strip"></div>
        <div className="skeleton skeleton-card"></div>
        <div className="skeleton skeleton-card"></div>
        <div className="skeleton skeleton-card"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* ---------- Header ---------- */}
      <header className="dash-header">
        <div>
          <h1>
            {getGreeting(now)}
            {firstName && ", " + firstName}
          </h1>
          <p>
            {formatLongDate(today)} · {formatCurrentClock(now)}
          </p>
        </div>

        <Link className="btn" to="/add-medicine">
          <PlusIcon size={20} /> Add medicine
        </Link>
      </header>

      {error && (
        <p className="alert alert-error" role="alert">
          <AlertIcon size={18} /> {error}
        </p>
      )}

      {/* ---------- Featured Spotlight Card ---------- */}
      {spotlightMedicine ? (
        <section className="spotlight glass">
          <div>
            <p className="spotlight-label">
              <ClockIcon size={16} />
              {dueNowMedicine ? "Due now, " : "Up next, "}
              {formatTime(spotlightMedicine.time)}
            </p>
            <h2>{spotlightMedicine.name}</h2>
            <p className="spotlight-meta">
              {spotlightMedicine.dosage}
              {spotlightMedicine.notes ? ", " + spotlightMedicine.notes : ""}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-lg"
            onClick={() => handleTaken(spotlightMedicine._id)}
            disabled={takingId === spotlightMedicine._id}
          >
            <CheckIcon size={20} />
            {takingId === spotlightMedicine._id ? "Saving..." : "Mark as taken"}
          </button>
        </section>
      ) : (
        <section className="spotlight glass">
          <div>
            <p className="spotlight-label">
              <CheckIcon size={16} />
              {todayTotal === 0 ? "Today's overview" : "Daily progress"}
            </p>
            <h2>
              {todayTotal === 0
                ? "No medicines scheduled today"
                : todayTaken === todayTotal
                ? "All caught up for today"
                : todayTaken + " of " + todayTotal + " doses taken"}
            </h2>
            <p className="spotlight-meta">
              {todayTotal === 0
                ? "Add a medicine to get clear reminders on this dashboard."
                : "Stay consistent with your schedule."}
            </p>
          </div>

          <div className="spotlight-ring" aria-label={percent + " percent taken"}>
            <svg viewBox="0 0 80 80">
              <circle cx="40" cy="40" r={radius} className="ring-track" />
              <circle
                cx="40"
                cy="40"
                r={radius}
                className="ring-value"
                strokeDasharray={circumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 40 40)"
              />
            </svg>
            <span className="ring-text">{percent}%</span>
          </div>
        </section>
      )}

      {/* ---------- 4 Glass Stat Cards ---------- */}
      <section className="stats-grid" aria-label="Status counts">
        <div className="stat-card glass stat-taken">
          <span className="stat-card-icon">
            <CheckIcon size={22} />
          </span>
          <div>
            <h2>{countLabel(dayMedicines, "Taken")}</h2>
            <p>Taken</p>
          </div>
        </div>
        <div className="stat-card glass stat-due">
          <span className="stat-card-icon">
            <ClockIcon size={22} />
          </span>
          <div>
            <h2>{countLabel(dayMedicines, "Due Now")}</h2>
            <p>Due now</p>
          </div>
        </div>
        <div className="stat-card glass stat-missed">
          <span className="stat-card-icon">
            <AlertIcon size={22} />
          </span>
          <div>
            <h2>{countLabel(dayMedicines, "Missed")}</h2>
            <p>Missed</p>
          </div>
        </div>
        <div className="stat-card glass stat-upcoming">
          <span className="stat-card-icon">
            <ClockIcon size={22} />
          </span>
          <div>
            <h2>{countLabel(dayMedicines, "Upcoming")}</h2>
            <p>Upcoming</p>
          </div>
        </div>
      </section>

      {/* ---------- Week Strip ---------- */}
      <section className="week-strip glass" aria-label="This week">
        {weekDays.map((day) => {
          const hasMedicines = medicines.some((item) => item.date === day.dateString);
          let className = "day";
          if (day.dateString === selectedDate) className += " selected";
          if (day.isToday) className += " today";

          return (
            <button
              type="button"
              key={day.dateString}
              className={className}
              onClick={() => setSelectedDate(day.dateString)}
            >
              <span className="day-name">{day.dayName}</span>
              <span className="day-number">{day.dayNumber}</span>
              <span className={hasMedicines ? "day-dot has-dot" : "day-dot"}></span>
            </button>
          );
        })}
      </section>

      {/* ---------- Chronological Day List ---------- */}
      <div className="section-header">
        <h2>{isToday ? "Today's medicines" : formatLongDate(selectedDate)}</h2>
        <div className="section-buttons">
          {!isToday && (
            <button
              type="button"
              className="btn btn-small btn-outline"
              onClick={() => setSelectedDate(today)}
            >
              Back to today
            </button>
          )}
        </div>
      </div>

      {dayMedicines.length === 0 ? (
        <div className="empty-state glass">
          <span className="empty-icon">
            <PillIcon size={28} />
          </span>
          <h3>{isToday ? "Nothing scheduled for today" : "Nothing scheduled for this day"}</h3>
          <p>Add a medicine to see it listed here in time order.</p>
          <Link className="btn btn-small" to="/add-medicine">
            <PlusIcon size={18} /> Add medicine
          </Link>
        </div>
      ) : (
        <ul className="med-list">
          {dayMedicines.map((medicine) => (
            <MedicineCard
              key={medicine._id}
              medicine={medicine}
              now={now}
              onTaken={handleTaken}
              onDelete={setMedicineToDelete}
              busy={takingId === medicine._id}
            />
          ))}
        </ul>
      )}

      {/* ---------- All My Medicines Table ---------- */}
      <div className="section-header" id="all-medicines">
        <h2>All my medicines</h2>
        <span className="count-pill">{medicines.length}</span>
      </div>

      {medicines.length === 0 ? (
        <p className="muted">You have not added any medicines yet.</p>
      ) : (
        <div className="table-card glass">
          <table>
            <thead>
              <tr>
                <th scope="col">Medicine</th>
                <th scope="col">Dosage</th>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
                <th scope="col">Status</th>
                <th scope="col" className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((medicine) => {
                const label = getReminderLabel(medicine, now);
                const tone = label.toLowerCase().replace(" ", "-");
                return (
                  <tr key={medicine._id}>
                    <td data-label="Medicine" className="cell-name">
                      {medicine.name}
                    </td>
                    <td data-label="Dosage">{medicine.dosage}</td>
                    <td data-label="Date">{medicine.date}</td>
                    <td data-label="Time">{formatTime(medicine.time)}</td>
                    <td data-label="Status">
                      <span className={"badge badge-" + tone}>
                        {label === "Due Now" ? "Due now" : label}
                      </span>
                    </td>
                    <td data-label="Actions" className="table-actions">
                      {medicine.status === "Pending" && (
                        <button
                          type="button"
                          className="icon-btn icon-btn-take"
                          onClick={() => handleTaken(medicine._id)}
                          disabled={takingId === medicine._id}
                          aria-label={"Mark " + medicine.name + " as taken"}
                          title="Mark as taken"
                        >
                          <CheckIcon size={18} />
                        </button>
                      )}
                      <Link
                        className="icon-btn"
                        to={"/edit-medicine/" + medicine._id}
                        aria-label={"Edit " + medicine.name}
                        title="Edit"
                      >
                        <EditIcon size={18} />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        onClick={() => setMedicineToDelete(medicine)}
                        aria-label={"Delete " + medicine.name}
                        title="Delete"
                      >
                        <TrashIcon size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {toast && (
        <Toast message={toast.text} type={toast.type} onClose={closeToast} />
      )}

      {medicineToDelete && (
        <ConfirmModal
          title="Delete this medicine?"
          message={"\"" + medicineToDelete.name + "\" will be removed permanently."}
          confirmText="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setMedicineToDelete(null)}
        />
      )}
    </div>
  );
}

export default Dashboard;
