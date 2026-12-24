// seed.js - creates a demo user and SAMPLE medicines (no real medical data).
// Run with:  npm run seed
// Demo login:  demo@example.com  /  demo1234

const dotenv = require("dotenv");
dotenv.config();

const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const User = require("./models/User");
const Medicine = require("./models/Medicine");

// Today's date as YYYY-MM-DD in local time
const getToday = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Remove old demo data so the seed can be run again
    const oldUser = await User.findOne({ email: "demo@example.com" });
    if (oldUser) {
      await Medicine.deleteMany({ user: oldUser._id });
      await User.deleteOne({ _id: oldUser._id });
    }

    const password = await bcrypt.hash("demo1234", 10);
    const user = await User.create({
      name: "User",
      email: "demo@example.com",
      password: password,
    });

    const today = getToday();

    await Medicine.create([
      { user: user._id, name: "Sample Vitamin C", dosage: "1 tablet", date: today, time: "08:00", notes: "After breakfast (sample data)" },
      { user: user._id, name: "Sample Medicine A", dosage: "5 ml", date: today, time: "12:30", notes: "Sample data" },
      { user: user._id, name: "Sample Medicine B", dosage: "2 tablets", date: today, time: "17:00" },
      { user: user._id, name: "Sample Calcium", dosage: "1 tablet", date: today, time: "21:00", notes: "After dinner (sample data)" },
      { user: user._id, name: "Sample Medicine C", dosage: "10 ml", date: today, time: "23:30" },
    ]);

    console.log("Seed complete. Login with demo@example.com / demo1234");
  } catch (error) {
    console.log("Seed failed: " + error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seed();
