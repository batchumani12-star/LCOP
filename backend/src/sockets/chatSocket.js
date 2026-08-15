const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const onlineUsers = new Map();

function initChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error("User not found"));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);
    io.emit("presence:update", { userId, online: true });

    socket.on("conversation:join", (conversationId) => {
      socket.join(`conversation:${conversationId}`);
    });

    socket.on("conversation:leave", (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on("message:send", async ({ conversationId, message, messageType = "TEXT" }) => {
      try {
        const saved = await Message.create({
          conversationId,
          senderId: socket.user._id,
          message,
          messageType,
        });
        await Conversation.findByIdAndUpdate(conversationId, { lastMessageAt: new Date() });
        io.to(`conversation:${conversationId}`).emit("message:new", saved);
      } catch (err) {
        socket.emit("message:error", { error: err.message });
      }
    });

    socket.on("typing:start", ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit("typing:start", { userId });
    });

    socket.on("typing:stop", ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit("typing:stop", { userId });
    });

    socket.on("message:read", async ({ conversationId }) => {
      await Message.updateMany(
        { conversationId, senderId: { $ne: socket.user._id }, isRead: false },
        { $set: { isRead: true } }
      );
      socket.to(`conversation:${conversationId}`).emit("message:read", { userId });
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(userId);
      io.emit("presence:update", { userId, online: false });
    });
  });
}

module.exports = { initChatSocket, onlineUsers };
