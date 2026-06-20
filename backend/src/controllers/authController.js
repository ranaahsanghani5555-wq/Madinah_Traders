import { User } from '../models/User.js';
import { ApiError, ok, created } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../services/tokenService.js';
import { audit } from '../services/auditService.js';

function authPayload(user) {
  return {
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
    user: user.toSafeJSON(),
  };
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
  if (!user.isActive) throw new ApiError('Account is inactive', 403, 'ACCOUNT_INACTIVE');

  user.lastLogin = new Date();
  await user.save();
  await audit({ userId: user._id, action: 'login', model: 'User', id: user._id, req });

  return ok(res, authPayload(user));
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError('Invalid or expired refresh token', 401, 'REFRESH_INVALID');
  }
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw new ApiError('Account not found or inactive', 401, 'ACCOUNT_INACTIVE');

  return ok(res, {
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
  });
});

export const logout = asyncHandler(async (req, res) => {
  // Stateless JWT: client discards tokens. We record the event for audit.
  if (req.user) {
    await audit({ userId: req.user._id, action: 'logout', model: 'User', id: req.user._id, req });
  }
  return ok(res, { message: 'Logged out' });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('employee', 'name designation');
  return ok(res, user.toSafeJSON());
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role, employee } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError('Email already in use', 409, 'DUPLICATE_KEY');

  const user = new User({ name, email, phone, role, employee: employee || undefined });
  await user.setPassword(password);
  await user.save();
  await audit({
    userId: req.user?._id,
    action: 'create',
    model: 'User',
    id: user._id,
    description: `Created user ${email} (${role})`,
    req,
  });
  return created(res, user.toSafeJSON());
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError('Current password is incorrect', 400, 'INVALID_PASSWORD');
  }
  await user.setPassword(newPassword);
  await user.save();
  await audit({ userId: user._id, action: 'update', model: 'User', id: user._id, description: 'Changed password', req });
  return ok(res, { message: 'Password updated' });
});
