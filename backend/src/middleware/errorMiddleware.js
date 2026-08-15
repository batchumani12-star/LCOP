const { error } = require("../utils/apiResponse");

function notFound(req, res, next) {
  error(res, 404, `Route not found: ${req.originalUrl}`);
}

function errorHandler(err, req, res, next) {
  console.error(err.stack);
  const statusCode = err.statusCode && err.statusCode !== 200 ? err.statusCode : 500;
  error(res, statusCode, err.message || "Internal server error", err.errors || {});
}

module.exports = { notFound, errorHandler };
