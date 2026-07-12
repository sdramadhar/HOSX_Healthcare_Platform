export function errorHandler(error, _req, res, _next) {
  res.status(error.status || 500).json({
    error: error.code || "server_error",
    message: error.message || "Unexpected HOSX server error"
  });
}
