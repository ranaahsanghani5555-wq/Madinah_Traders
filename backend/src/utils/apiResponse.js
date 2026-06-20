/** Consistent API envelope helpers. */

export function ok(res, data = null, meta = undefined, status = 200) {
  const body = { success: true, data };
  if (meta !== undefined) body.meta = meta;
  return res.status(status).json(body);
}

export function created(res, data = null, meta = undefined) {
  return ok(res, data, meta, 201);
}

export function fail(res, message, code = 'ERROR', status = 400, details = undefined) {
  const error = { message, code };
  if (details !== undefined) error.details = details;
  return res.status(status).json({ success: false, error });
}

/** Application error carrying an HTTP status + code, handled centrally. */
export class ApiError extends Error {
  constructor(message, status = 400, code = 'ERROR', details = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
