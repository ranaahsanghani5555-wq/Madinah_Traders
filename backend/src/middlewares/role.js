import { ApiError } from '../utils/apiResponse.js';

/**
 * Restricts a route to the given role(s). Must run after `auth`.
 * Usage: router.post('/', auth, role('admin'), handler)
 */
export function role(...allowed) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError('Authentication required', 401, 'UNAUTHENTICATED'));
    if (!allowed.includes(req.user.role)) {
      return next(new ApiError('You do not have permission to perform this action', 403, 'FORBIDDEN'));
    }
    next();
  };
}

export const adminOnly = role('admin');
