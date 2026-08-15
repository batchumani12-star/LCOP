const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { error } = require("../utils/apiResponse");

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return error(res, 401, "Not authorized, no token provided");
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return error(res, 401, "Not authorized, user no longer exists");
    req.user = user;
    next();
  } catch (err) {
    return error(res, 401, "Not authorized, invalid or expired token", err.message);
  }
}

module.exports = protect;
