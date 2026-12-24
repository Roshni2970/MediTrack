// models/Medicine.js
// Describes one medicine reminder. Every medicine belongs to one user.
// date is stored as text "YYYY-MM-DD" and time as text "HH:MM" (24 hour)
// so that it is easy to compare and show on the frontend.

const mongoose = require("mongoose");

const isValidCalendarDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
};

const medicineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
      maxlength: [100, "Medicine name cannot be more than 100 characters"],
    },
    dosage: {
      type: String,
      required: [true, "Dosage is required"],
      trim: true,
      maxlength: [50, "Dosage cannot be more than 50 characters"],
    },
    date: {
      type: String,
      required: [true, "Date is required"],
      validate: {
        validator: isValidCalendarDate,
        message: "Date must be a valid calendar date in YYYY-MM-DD format",
      },
    },
    time: {
      type: String,
      required: [true, "Time is required"],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:MM format (24 hour)"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, "Notes cannot be more than 300 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: {
        values: ["Pending", "Taken"],
        message: "Status must be Pending or Taken",
      },
      default: "Pending",
    },
  },
  { timestamps: true }
);

// Speeds up fetching a user's medicines sorted by date and time
medicineSchema.index({ user: 1, date: 1, time: 1 });

module.exports = mongoose.model("Medicine", medicineSchema);
