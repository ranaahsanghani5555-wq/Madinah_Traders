import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { ApiError, fail } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

export function notFound(req, res) {
  return fail(res, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND', 404);
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Zod validation errors
  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({ path: e.path.join('.'), message: e.message }));
    return fail(res, 'Validation failed', 'VALIDATION_ERROR', 422, details);
  }

  // Mongoose validation
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
    return fail(res, 'Validation failed', 'VALIDATION_ERROR', 422, details);
  }

  // Mongoose bad ObjectId
  if (err instanceof mongoose.Error.CastError) {
    return fail(res, `Invalid ${err.path}: ${err.value}`, 'CAST_ERROR', 400);
  }

  // Duplicate key
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    return fail(res, `Duplicate value for: ${field}`, 'DUPLICATE_KEY', 409, err.keyValue);
  }

  // Our own errors
  if (err instanceof ApiError) {
    return fail(res, err.message, err.code, err.status, err.details);
  }

  logger.error(err);
  const status = err.status || 500;
  const message =
    status === 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  return fail(res, message, err.code || 'INTERNAL_ERROR', status);
}
