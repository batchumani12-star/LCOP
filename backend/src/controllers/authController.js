const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { success, error } = require("../utils/apiResponse");

async function register(req, res) {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return error(res, 400, "Name, email and password are required");
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return error(res, 400, "An account with this email already exists");

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ name, email, phone, passwordHash, role: "USER" });
    const token = generateToken(user._id, user.role);

    return success(res, 201, "Account created successfully", {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return error(res, 500, "Registration failed", err.message);
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return error(res, 400, "Email and password are required");

    const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
    if (!user) return error(res, 401, "Invalid email or password");

    const match = await user.comparePassword(password);
    if (!match) return error(res, 401, "Invalid email or password");

    const token = generateToken(user._id, user.role);
    return success(res, 200, "Login successful", {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return error(res, 500, "Login failed", err.message);
  }
}

async function me(req, res) {
  return success(res, 200, "Current user fetched", { user: req.user });
}

async function logout(req, res) {
  // JWT is stateless; logout is handled client-side by discarding the token.
  return success(res, 200, "Logged out successfully");
}

module.exports = { register, login, me, logout };
