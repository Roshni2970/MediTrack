// controllers/medicineController.js
// Medicine CRUD. Every query includes user: req.user._id,
// so a user can only see and change their own medicines.

const mongoose = require("mongoose");
const Medicine = require("../models/Medicine");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Only these fields can be sent by the user (the user id comes from the token)
const pickMedicineFields = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {};
  }
  const data = {};
  const fields = ["name", "dosage", "date", "time", "notes"];
  fields.forEach((field) => {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string") {
        const error = new Error(field + " must be text");
        error.statusCode = 400;
        throw error;
      }
      data[field] = body[field].trim();
    }
  });
  return data;
};

// POST /api/medicines
const addMedicine = async (req, res, next) => {
  try {
    let data;
    try {
      data = pickMedicineFields(req.body);
    } catch (err) {
      res.status(err.statusCode || 400);
      throw err;
    }
    data.user = req.user._id;

    const medicine = await Medicine.create(data); // schema validation runs here

    res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      data: medicine,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/medicines  - all medicines of the logged-in user, sorted by date then time
const getMedicines = async (req, res, next) => {
  try {
    const medicines = await Medicine.find({ user: req.user._id }).sort({
      date: 1,
      time: 1,
    });

    res.status(200).json({
      success: true,
      count: medicines.length,
      data: medicines,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/medicines/:id
const getMedicineById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid medicine ID");
    }

    const medicine = await Medicine.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!medicine) {
      res.status(404);
      throw new Error("Medicine not found");
    }

    res.status(200).json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};

// PUT /api/medicines/:id  - edit medicine details
const updateMedicine = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid medicine ID");
    }

    const medicine = await Medicine.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!medicine) {
      res.status(404);
      throw new Error("Medicine not found");
    }

    let data;
    try {
      data = pickMedicineFields(req.body);
    } catch (err) {
      res.status(err.statusCode || 400);
      throw err;
    }
    if (Object.keys(data).length === 0) {
      res.status(400);
      throw new Error("Please send at least one field to update");
    }

    // If the date or time changes, the medicine is pending again
    if (
      (data.date && data.date !== medicine.date) ||
      (data.time && data.time !== medicine.time)
    ) {
      medicine.status = "Pending";
    }

    medicine.set(data);
    await medicine.save(); // save() runs the schema validation again

    res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      data: medicine,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/medicines/:id/taken  - mark as Taken
const markAsTaken = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid medicine ID");
    }

    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: "Taken" },
      { new: true, runValidators: true }
    );

    if (!medicine) {
      res.status(404);
      throw new Error("Medicine not found");
    }

    res.status(200).json({
      success: true,
      message: "Medicine marked as taken",
      data: medicine,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/medicines/:id
const deleteMedicine = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400);
      throw new Error("Invalid medicine ID");
    }

    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!medicine) {
      res.status(404);
      throw new Error("Medicine not found");
    }

    res.status(200).json({
      success: true,
      message: "Medicine deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  markAsTaken,
  deleteMedicine,
};
