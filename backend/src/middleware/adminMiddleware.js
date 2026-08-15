const { error } = require("../utils/apiResponse");

function adminOnly(req, res, next) {
  if (req.user && req.user.role === "ADMIN") return next();
  return error(res, 403, "Admin access required");
}

module.exports = adminOnly;
