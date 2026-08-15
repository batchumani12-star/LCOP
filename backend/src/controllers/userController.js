const User = require("../models/User");
const { success, error } = require("../utils/apiResponse");

async function getUsers(req, res) {
  try {
    const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
    return success(res, 200, "Users fetched", { users });
  } catch (err) {
    return error(res, 500, "Failed to fetch users", err.message);
  }
}

async function getUserById(req, res) {
  try {
    const user = await User.findById(req.params.id).select("-passwordHash");
    if (!user) return error(res, 404, "User not found");
    return success(res, 200, "User fetched", { user });
  } catch (err) {
    return error(res, 500, "Failed to fetch user", err.message);
  }
}

async function updateProfile(req, res) {
  try {
    const { name, email, phone, address, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user) return error(res, 404, "User not found");

    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
      if (existing) return error(res, 400, "An account with this email already exists");
      user.email = email;
    }

    if (name) user.name = name;
    user.phone = phone || "";
    user.address = address || "";

    if (req.file) {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      user.avatar = `${baseUrl}/uploads/${req.file.filename}`;
    }

    if (newPassword) {
      if (!currentPassword) return error(res, 400, "Current password is required to set a new password");
      const match = await user.comparePassword(currentPassword);
      if (!match) return error(res, 400, "Current password is incorrect");
      if (newPassword.length < 6) return error(res, 400, "New password must be at least 6 characters");
      user.passwordHash = await User.hashPassword(newPassword);
    }

    await user.save();

    return success(res, 200, "Profile updated successfully", {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        avatar: user.avatar,
        role: user.role,
      },
    });
  } catch (err) {
    return error(res, 400, "Failed to update profile", err.message);
  }
}

module.exports = { getUsers, getUserById, updateProfile };
