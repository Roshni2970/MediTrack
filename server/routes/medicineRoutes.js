// routes/medicineRoutes.js
const express = require("express");
const router = express.Router();

const {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  markAsTaken,
  deleteMedicine,
} = require("../controllers/medicineController");
const { protect } = require("../middleware/authMiddleware");

// Every medicine route needs a valid token
router.use(protect);

router.post("/", addMedicine);
router.get("/", getMedicines);
router.get("/:id", getMedicineById);
router.put("/:id", updateMedicine);
router.patch("/:id/taken", markAsTaken);
router.delete("/:id", deleteMedicine);

module.exports = router;
