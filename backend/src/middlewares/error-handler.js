export function errorHandler(error, _req, res, _next) {
  const status = error.statusCode || error.status || 500;
  const code = error.code || 'INTERNAL_ERROR';
  const message =
    status >= 500 ? 'Error interno del servidor' : error.message || 'Error';

  return res.status(status).json({
    success: false,
    error: {
      code,
      message,
      details: null,
    },
  });
}
