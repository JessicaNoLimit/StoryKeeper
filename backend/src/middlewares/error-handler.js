export function errorHandler(error, _req, res, _next) {
  const isValidationError =
    error.name === 'ZodError' || error.code === 'VALIDATION_ERROR';
  const exposeDetails = process.env.NODE_ENV !== 'production';
  const status = isValidationError
    ? 422
    : error.statusCode || error.status || 500;
  const code = isValidationError
    ? 'VALIDATION_ERROR'
    : error.code || 'INTERNAL_ERROR';
  const message = isValidationError
    ? 'Datos inválidos'
    : status >= 500
      ? 'Error interno del servidor'
      : error.message || 'Error';

  return res.status(status).json({
    success: false,
    error: {
      code,
      message,
      details: exposeDetails ? (error.details ?? null) : null,
    },
  });
}
