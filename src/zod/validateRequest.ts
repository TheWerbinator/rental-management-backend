import { RequestHandler } from "express";
import { z } from "zod";

// Local copy of validateRequest from zod-express-middleware, which is abandoned and only supports zod 3.
export const validateRequest =
  <TParams = any, TQuery = any, TBody = any>(schemas: {
    params?: z.ZodType<TParams>;
    query?: z.ZodType<TQuery>;
    body?: z.ZodType<TBody>;
  }): RequestHandler<TParams, any, TBody, TQuery> =>
  (req, res, next) => {
    const errors = [];
    for (const [type, schema, value] of [
      ["Params", schemas.params, req.params],
      ["Query", schemas.query, req.query],
      ["Body", schemas.body, req.body],
    ] as const) {
      const parsed = schema?.safeParse(value);
      // Zod 4 errors serialize as { name, message }; keep the zod 3 JSON shape clients already got.
      if (parsed && !parsed.success)
        errors.push({ type, errors: { issues: parsed.error.issues, name: "ZodError" } });
    }
    if (errors.length > 0) return res.status(400).send(errors);
    return next();
  };
