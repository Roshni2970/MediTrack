// server.js - entry point of the backend

const dotenv = require("dotenv");
dotenv.config(); // load variables from .env

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const medicineRoutes = require("./routes/medicineRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// CORS lets the React app (a different address) call this API.
// CLIENT_URL can hold more than one address separated by commas.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));

// Read JSON from the request body
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Medicine Reminder API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);

// Error handling must be LAST
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.log("MONGO_URI is missing in .env file");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.log("JWT_SECRET is missing in .env file");
  process.exit(1);
}

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
  });
});
