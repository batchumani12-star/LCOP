function success(res, statusCode, message, data = {}) {
  return res.status(statusCode).json({ success: true, message, data });
}

function error(res, statusCode, message, err = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === "production" ? {} : err,
  });
}

module.exports = { success, error };
