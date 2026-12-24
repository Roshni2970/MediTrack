// Reminder logic (plain JavaScript, no React) so it is easy to read and test.
//
// Rules for a medicine that is still Pending:
//   - date is before today          -> Missed
//   - date is after today           -> Upcoming
//   - today, time not reached yet   -> Upcoming
//   - today, within 15 minutes after the time -> Due Now
//   - today, more than 15 minutes late        -> Missed
// A medicine with status Taken is always "Taken".

export const DUE_WINDOW_MINUTES = 15;

// Returns a date as "YYYY-MM-DD" using the local time of the computer
export function getDateString(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

export function getReminderLabel(medicine, now = new Date()) {
  if (medicine.status === "Taken") {
    return "Taken";
  }

  const today = getDateString(now);

  // "YYYY-MM-DD" text can be compared directly like normal text
  if (medicine.date < today) return "Missed";
  if (medicine.date > today) return "Upcoming";

  const parts = medicine.time.split(":");
  const medicineMinutes = Number(parts[0]) * 60 + Number(parts[1]);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const minutesLate = nowMinutes - medicineMinutes;

  if (minutesLate < 0) return "Upcoming";
  if (minutesLate <= DUE_WINDOW_MINUTES) return "Due Now";
  return "Missed";
}

// Checks that a string is a real calendar date in YYYY-MM-DD format
export function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

// Checks that a string is a 24-hour time in HH:MM format
export function isValidTimeString(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// Converts "14:30" to "2:30 PM" for display
export function formatTime(time) {
  if (!isValidTimeString(time)) return time || "";
  const parts = time.split(":");
  let hours = Number(parts[0]);
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return hours + ":" + parts[1] + " " + suffix;
}

// "2026-12-17" -> "Thursday, 17 December"
export function formatLongDate(dateString) {
  const parts = dateString.split("-").map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

// Good morning / afternoon / evening
export function getGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// The 7 days (Monday to Sunday) of the current week, used by the week strip
export function getWeekDays(now = new Date()) {
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const daysSinceMonday = (now.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
  const todayString = getDateString(now);

  return names.map((name, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - daysSinceMonday + index
    );
    const dateString = getDateString(date);
    return {
      dateString: dateString,
      dayName: name,
      dayNumber: date.getDate(),
      isToday: dateString === todayString,
    };
  });
}

// Which part of the day a time belongs to ("08:30" -> "Morning").
// Used to group the reminder list on the Dashboard.
export function getDayPart(time) {
  const hour = Number(time.split(":")[0]);
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  if (hour < 21) return "Evening";
  return "Night";
}
