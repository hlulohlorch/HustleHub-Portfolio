const express = require("express");
const { getMyIncome } = require("../controllers/incomeController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/income - Freelancer sees their total income and estimated tax
router.get("/", protect, authorize("Freelancer"), getMyIncome);

module.exports = router;