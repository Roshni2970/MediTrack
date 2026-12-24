// config/db.js
// Connects the app to MongoDB using Mongoose.

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected: " + connection.connection.host);
  } catch (error) {
    console.log("MongoDB connection failed: " + error.message);
    process.exit(1); // the app cannot work without a database
  }
};

module.exports = connectDB;
