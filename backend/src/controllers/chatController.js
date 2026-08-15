const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const User = require("../models/User");
const { success, error } = require("../utils/apiResponse");

async function getConversations(req, res) {
  try {
    // Admins see all conversations, users see their own conversations
    const filter = req.user.role === "ADMIN" ? {} : { userId: req.user._id };
    const conversations = await Conversation.find(filter)
      .populate("userId", "name email")
      .populate("productId", "name code price images")
      .sort({ lastMessageAt: -1 });
    return success(res, 200, "Conversations fetched", { conversations });
  } catch (err) {
    return error(res, 500, "Failed to fetch conversations", err.message);
  }
}

async function createConversation(req, res) {
  try {
    const { productId } = req.body;
    // Reuse existing OPEN conversation for the same user+product to avoid duplicates
    let conversation = await Conversation.findOne({ userId: req.user._id, productId, status: "OPEN" });
    if (!conversation) {
      // assign to an admin user (first found) so admin can manage chats
      const adminUser = await User.findOne({ role: "ADMIN" }).select("_id");
      const adminId = adminUser ? adminUser._id : undefined;
      conversation = await Conversation.create({ userId: req.user._id, productId, adminId, status: "OPEN" });
    }
    return success(res, 201, "Conversation ready", { conversation });
  } catch (err) {
    return error(res, 400, "Failed to start conversation", err.message);
  }
}

async function getConversationById(req, res) {
  try {
    const conversation = await Conversation.findById(req.params.id)
      .populate("userId", "name email")
      .populate("productId", "name code price images");
    if (!conversation) return error(res, 404, "Conversation not found");
    
    // Check if user has permission: user owns it, assigned admin, or any ADMIN can view
    const isAdmin = req.user.role === "ADMIN";
    const isOwner = conversation.userId && conversation.userId._id ? conversation.userId._id.toString() === req.user._id.toString() : conversation.userId.toString() === req.user._id.toString();
    const isAssignedAdmin = conversation.adminId && conversation.adminId.toString() === req.user._id.toString();
    if (!isOwner && !isAssignedAdmin && !isAdmin) return error(res, 403, "Access denied");
    
    return success(res, 200, "Conversation fetched", { conversation });
  } catch (err) {
    return error(res, 500, "Failed to fetch conversation", err.message);
  }
}

async function getMessages(req, res) {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return error(res, 404, "Conversation not found");
    
    // Check if user has permission: owner, assigned admin, or any ADMIN can view
    const isAdmin = req.user.role === "ADMIN";
    const isOwner = conversation.userId.toString() === req.user._id.toString();
    const isAssignedAdmin = conversation.adminId && conversation.adminId.toString() === req.user._id.toString();
    if (!isOwner && !isAssignedAdmin && !isAdmin) return error(res, 403, "Access denied");
    
    const messages = await Message.find({ conversationId: req.params.id }).sort({ createdAt: 1 });
    return success(res, 200, "Messages fetched", { messages });
  } catch (err) {
    return error(res, 500, "Failed to fetch messages", err.message);
  }
}

async function sendMessage(req, res) {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return error(res, 404, "Conversation not found");
    
    // Check if user has permission: owner, assigned admin, or any ADMIN can send
    const isAdmin = req.user.role === "ADMIN";
    const isOwner = conversation.userId.toString() === req.user._id.toString();
    const isAssignedAdmin = conversation.adminId && conversation.adminId.toString() === req.user._id.toString();
    if (!isOwner && !isAssignedAdmin && !isAdmin) return error(res, 403, "Access denied");
    
    const { message, messageType = "TEXT" } = req.body;
    if (!message) return error(res, 400, "Message content is required");
    const msg = await Message.create({
      conversationId: req.params.id,
      senderId: req.user._id,
      message,
      messageType,
    });
    await Conversation.findByIdAndUpdate(req.params.id, { lastMessageAt: new Date() });
    return success(res, 201, "Message sent", { message: msg });
  } catch (err) {
    return error(res, 400, "Failed to send message", err.message);
  }
}

async function deleteConversation(req, res) {
  try {
    const { id } = req.params;
    // delete all messages first, then the conversation
    await Message.deleteMany({ conversationId: id });
    const conv = await Conversation.findByIdAndDelete(id);
    if (!conv) return error(res, 404, "Conversation not found");
    return success(res, 200, "Conversation deleted", {});
  } catch (err) {
    return error(res, 500, "Failed to delete conversation", err.message);
  }
}

async function getUnreadCount(req, res) {
  try {
    // determine conversations visible to the user (user's own conversations or admin-assigned conversations)
    let convFilter = {};
    if (req.user.role === "ADMIN") {
      // admins see all conversations
      convFilter = {};
    } else {
      convFilter = { userId: req.user._id };
    }
    const convs = await Conversation.find(convFilter).select("_id");
    const convIds = convs.map((c) => c._id);
    if (!convIds.length) return success(res, 200, "Unread count fetched", { unreadCount: 0 });
    const count = await Message.countDocuments({ conversationId: { $in: convIds }, isRead: false, senderId: { $ne: req.user._id } });
    return success(res, 200, "Unread count fetched", { unreadCount: count });
  } catch (err) {
    return error(res, 500, "Failed to fetch unread count", err.message);
  }
}

module.exports = { getConversations, createConversation, getConversationById, getMessages, sendMessage, deleteConversation, getUnreadCount };
