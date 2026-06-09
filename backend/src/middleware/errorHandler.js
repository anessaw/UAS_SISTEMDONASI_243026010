function notFound(req, res, next) {
  const error = new Error(`Endpoint tidak ditemukan: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const payload = {
    success: false,
    message: err.message || 'Terjadi kesalahan pada server'
  };

  if (process.env.NODE_ENV !== 'production' && err.details) payload.details = err.details;
  if (process.env.NODE_ENV !== 'production' && err.stack) payload.stack = err.stack;

  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
