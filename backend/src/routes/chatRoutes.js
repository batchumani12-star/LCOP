const express = require("express");
const {
  getConversations,
  createConversation,
  getConversationById,
  getMessages,
  sendMessage,
  deleteConversation,
  getUnreadCount,
} = require("../controllers/chatController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

router.get("/", protect, getConversations);
router.get("/unread-count", protect, getUnreadCount);
router.post("/", protect, createConversation);
router.get("/:id", protect, getConversationById);
router.get("/:id/messages", protect, getMessages);
router.post("/:id/messages", protect, sendMessage);
// Allow admins to delete an entire conversation (and its messages)
router.delete("/:id", protect, adminOnly, deleteConversation);

module.exports = router;
