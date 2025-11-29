import { rateLimiter } from "hono-rate-limiter";

export const generalRateLimiter = rateLimiter({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: "draft-6",
  keyGenerator: (c) =>
    c.req.header("x-forwarded-for") || c.req.header("x-real-ip") || "unknown",
  handler: (c) =>
    c.json(
      {
        success: false,
        error: "Too Many Requests",
        message: "Rate limit exceeded. Please try again later.",
      },
      429,
    ),
});

export const authRateLimiter = rateLimiter({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-6",
  keyGenerator: (c) =>
    c.req.header("x-forwarded-for") || c.req.header("x-real-ip") || "unknown",
  handler: (c) =>
    c.json(
      {
        success: false,
        error: "Too Many Requests",
        message: "Too many authentication attempts. Please try again later.",
      },
      429,
    ),
});

export const uploadRateLimiter = rateLimiter({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-6",
  keyGenerator: (c) =>
    c.req.header("x-forwarded-for") || c.req.header("x-real-ip") || "unknown",
  handler: (c) =>
    c.json(
      {
        success: false,
        error: "Too Many Requests",
        message: "Upload rate limit exceeded. Please try again later.",
      },
      429,
    ),
});
