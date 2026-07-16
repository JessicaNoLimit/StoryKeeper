import { createHttpError } from '../utils/http-error.js';

export function notFoundHandler(_req, _res, next) {
  return next(
    createHttpError(404, 'RESOURCE_NOT_FOUND', 'Recurso no encontrado'),
  );
}
