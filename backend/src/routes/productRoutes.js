const express = require("express");
const {
  getProducts,
  getWeddingCards,
  getPrintingProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/wedding-cards", getWeddingCards);
router.get("/printing", getPrintingProducts);
router.get("/", getProducts);
router.get("/:id", getProductById);

router.post("/", protect, adminOnly, upload.array("images", 8), createProduct);
router.put("/:id", protect, adminOnly, upload.array("images", 8), updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;
