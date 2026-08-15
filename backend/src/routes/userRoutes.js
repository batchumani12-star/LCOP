const express = require("express");
const { getUsers, getUserById, updateProfile } = require("../controllers/userController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", protect, adminOnly, getUsers);
router.put("/profile", protect, upload.single("avatar"), updateProfile);
router.get("/:id", protect, adminOnly, getUserById);

module.exports = router;
