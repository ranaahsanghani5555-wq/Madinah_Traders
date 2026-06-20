/**
 * Validates req[source] against a zod schema, replacing it with the parsed
 * (coerced/stripped) value. Throws ZodError → handled centrally (422).
 */
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return next(result.error);
    req[source] = result.data;
    next();
  };
