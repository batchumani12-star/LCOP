require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const { initChatSocket } = require("./sockets/chatSocket");
const { startCleanupJob } = require("./cleanupConversations");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const quotationRoutes = require("./routes/quotationRoutes");

connectDB();

const app = express();
const server = http.createServer(app);

const clientUrls = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);
const corsOptions = {
  origin(origin, callback) {
    if (!origin || clientUrls.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
};

const io = new Server(server, {
  cors: corsOptions,
});

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());
app.use("/uploads", express.static("uploads"));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: "Too many attempts, please try again later", error: {} },
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.get("/api/health", (req, res) => res.json({ success: true, message: "LCOP Printing Press API is running" }));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/conversations", chatRoutes);
app.use("/api/quotations", quotationRoutes);

app.use(notFound);
app.use(errorHandler);

initChatSocket(io);
// start cleanup job to remove conversations older than 30 days (and their messages)
startCleanupJob();

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`LCOP backend running on port ${PORT}`));
