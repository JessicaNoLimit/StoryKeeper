import { createHttpError } from '../utils/http-error.js';
import { verifySupabaseAccessToken } from '../providers/auth/supabase-auth.js';

function extractBearerToken(authorizationHeader) {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return null;
  }

  return token;
}

export function createAuthMiddleware({
  verifyAccessToken = verifySupabaseAccessToken,
} = {}) {
  return async function authMiddleware(req, _res, next) {
    try {
      const accessToken = extractBearerToken(req.headers.authorization);
      if (!accessToken) {
        throw createHttpError(
          401,
          'AUTHENTICATION_REQUIRED',
          'Necesitas iniciar sesión para continuar',
        );
      }

      const user = await verifyAccessToken(accessToken);
      req.auth = {
        user,
        accessToken,
      };

      return next();
    } catch (error) {
      return next(
        error.statusCode
          ? error
          : createHttpError(
              401,
              'AUTHENTICATION_REQUIRED',
              'Necesitas iniciar sesión para continuar',
            ),
      );
    }
  };
}

export const authMiddleware = createAuthMiddleware();
