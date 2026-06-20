import { verifyAccessToken } from '../services/tokenService.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/** Requires a valid access token; attaches req.user (the User doc). */
export const auth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError('Authentication required', 401, 'UNAUTHENTICATED');

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError('Invalid or expired token', 401, 'TOKEN_INVALID');
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) {
    throw new ApiError('Account not found or inactive', 401, 'ACCOUNT_INACTIVE');
  }

  req.user = user;
  next();
});
