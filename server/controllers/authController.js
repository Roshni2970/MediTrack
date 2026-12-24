// controllers/authController.js
// Register, login and "who am I" logic.

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Creates a token that contains the user's id. It expires in 7 days.
const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Only send safe fields to the frontend (never the password)
const userToSend = (user) => {
  return { id: user._id, name: user.name, email: user.email };
};

// POST /api/auth/register
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400);
      throw new Error("Name, email and password are required");
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      res.status(400);
      throw new Error("Name, email and password are required");
    }

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      res.status(400);
      throw new Error("Please enter a valid email");
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters");
    }

    const emailInUse = await User.findOne({ email: cleanEmail });
    if (emailInUse) {
      res.status(400);
      throw new Error("An account with this email already exists");
    }

    // 10 is the "salt rounds": how much work bcrypt does to hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token: createToken(user._id),
      user: userToSend(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400);
      throw new Error("Email and password are required");
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    const user = await User.findOne({ email: cleanEmail });

    // Same message for wrong email and wrong password, so nobody can guess emails
    if (!user) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      token: createToken(user._id),
      user: userToSend(user),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me  (protected) - returns the logged-in user
const getMe = async (req, res) => {
  res.status(200).json({ success: true, user: userToSend(req.user) });
};

module.exports = { registerUser, loginUser, getMe };
