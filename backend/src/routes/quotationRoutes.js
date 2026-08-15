const express = require("express");
const {
  createQuotation,
  getQuotations,
  getQuotationById,
  updateQuotation,
} = require("../controllers/quotationController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

router.post("/", protect, adminOnly, createQuotation);
router.get("/", protect, getQuotations);
router.get("/:id", protect, getQuotationById);
router.put("/:id", protect, updateQuotation);

module.exports = router;
